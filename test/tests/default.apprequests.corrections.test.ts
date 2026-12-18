import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, requestAction, updatePromptMutation, type Graphql } from './complex.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * An invalidated applicant prompt is a correction the applicant is asked to make, and the applicant is only told about
 * it while they are able to make it. A reviewer who invalidates one (the default demo's `vaccine_review_prompt` marks
 * `other_cats_vaccines_prompt` invalid when a record is unsatisfactory) does so while the request is SUBMITTED, where
 * the applicant cannot edit, so the correction stays hidden until the request is returned to the applicant. Offering it
 * sooner put a "Make corrections" link on the dashboard card that led to a 404. An invalidation the applicant causes
 * (`which_state_prompt` invalidates `have_yard_prompt`) happens while they are editing, and shows right away.
 */
const vaccineReason = 'One or more vaccination documents are invalid. Please re-upload.'
const yardReason = 'Need to test prestage with invalidated prompt'
// other default specs give this applicant requests in periods of their own, so pick the dashboard card by period
const periodCardSelector = '.max-w-\\[680px\\]'

type CorrectionCaused = { promptKey: string, title: string, reason: string | null, holdsApplication: boolean, otherProgramsHeld: string[] }
type PromptState = { id: number, key: string, invalidated: boolean, invalidatedReason: string | null, invalidatedByPromptKey: string | null, awaitingCorrection: boolean, correctionsCaused: CorrectionCaused[] }
async function promptsByKey (graphql: Graphql, appRequestId: number, key: string) {
  const response = await graphql<{ appRequests?: { applications: { requirements: { prompts: PromptState[] }[] }[] }[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) { appRequests(filter: { ids: $ids }) { applications { requirements { prompts { id key invalidated invalidatedReason invalidatedByPromptKey awaitingCorrection correctionsCaused { promptKey title reason holdsApplication otherProgramsHeld } } } } } }
  `, { ids: [appRequestId] })
  if (!response.appRequests) throw new Error(`prompts query failed: ${JSON.stringify(response.errors)}`)
  const prompts = response.appRequests[0].applications.flatMap(a => a.requirements.flatMap(r => r.prompts.filter(p => p.key === key)))
  expect(prompts.length, `${key} should be on the request`).toBeGreaterThan(0)
  return prompts
}

type PromptRow = { id: number, visibility: string, moot: boolean }
async function rowsByKey (graphql: Graphql, appRequestId: number, key: string) {
  const response = await graphql<{ appRequests: { applications: { requirements: { prompts: (PromptRow & { key: string })[] }[] }[] }[] }>(`
    query ($ids: [ID!]) { appRequests(filter: { ids: $ids }) { applications { requirements { prompts { id key visibility moot } } } } }
  `, { ids: [appRequestId] })
  return response.appRequests[0].applications.flatMap(a => a.requirements.flatMap(r => r.prompts.filter(p => p.key === key)))
}

test.describe.serial('Reviewer-initiated corrections reach the applicant when the request is returned', { tag: '@default' }, () => {
  const stamp = Date.now()
  const periodName = `Corrections Period ${stamp}`
  const openDate = DateTime.now().setZone('America/Chicago').minus({ days: 1 }).toISO()
  const closeDate = DateTime.now().setZone('America/Chicago').plus({ days: 1 }).toISO()

  let appRequestId = 0

  // the qualified applicant answers, except this applicant has other cats and uploads their records
  const doc = (i: number) => ({ _type: 'UploadInfo', name: `doc${i}.pdf`, mime: 'application/pdf', size: 100, multipartIndex: i })
  const answers = new Map<string, Map<string, any>>([
    ...promptMapApplicantQualified,
    ['other_cats_prompt', new Map([['other_cats', { hasOtherCats: true }]])],
    ['other_cats_vaccines_prompt', new Map([['docs', { distemperDoc: doc(0), rabiesDoc: doc(1), felineLeukemiaDoc: doc(2), felineHIVDoc: doc(3) }]])]
  ])

  test('Applicant - answer with other cats and submit', async ({ suRequest, applicantRequest }) => {
    const { createPeriod } = await suRequest.graphql<{ createPeriod: { period: { id: number } } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: periodName, code: `CORR${stamp}`, openDate, closeDate })
    const periodId = createPeriod.period.id
    await suRequest.graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })

    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation CreateAppRequest($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, answers)
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - an unsatisfactory vaccine record invalidates the applicant\'s upload', async ({ suRequest, suPage }) => {
    const [vaccineReview] = await promptsByKey(suRequest.graphql, appRequestId, 'vaccine_review_prompt')
    const data = { distemper: { satisfactory: false }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }
    await expectAction(suRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: vaccineReview.id, data })

    for (const prompt of await promptsByKey(suRequest.graphql, appRequestId, 'other_cats_vaccines_prompt')) {
      expect(prompt.invalidated).toEqual(true)
      expect(prompt.invalidatedReason).toEqual(vaccineReason)
      // the answer that raised the correction is recorded, and the upload is marked as what holds the application
      expect(prompt.invalidatedByPromptKey).toEqual('vaccine_review_prompt')
      expect(prompt.awaitingCorrection).toEqual(true)
    }

    // the reviewer is told, under the answer that caused it, what must be corrected and that it holds this program
    const [review] = await promptsByKey(suRequest.graphql, appRequestId, 'vaccine_review_prompt')
    expect(review.correctionsCaused).toHaveLength(1)
    expect(review.correctionsCaused[0]).toMatchObject({ promptKey: 'other_cats_vaccines_prompt', reason: vaccineReason, holdsApplication: true, otherProgramsHeld: [] })
    await suPage.goto(`/requests/${appRequestId}/approve/adopt_a_cat_program`)
    const notice = suPage.locator('.corrections-caused')
    await expect(notice).toHaveCount(1)
    // su may switch the correction, so the title's "required" is the underlined text that opens the dropdown
    await expect(notice.locator('.corrections-caused-title')).toHaveText('Applicant correction required')
    await expect(notice.getByRole('button', { name: 'Make correction required or not' })).toHaveText('required')
    await expect(notice.locator('.corrections-caused-prompt')).toHaveText(review.correctionsCaused[0].title)
    await expect(notice).not.toContainText(vaccineReason)
    await expect(notice).not.toContainText('Holding')
    await expect(notice.locator('.corrections-caused-label')).toHaveText(['Applicant question:', 'Applicant notified:'])
    await expect(notice.locator('.corrections-caused-notified')).toHaveText('No')
    // and the panel holding the disabled "Complete program" says the applicant's correction is what it waits on
    const completion = suPage.locator('#complete-program-tasks')
    await expect(completion).toContainText('1 answer needs correction by the applicant, who has not been asked yet.')
    await expect(completion.getByRole('button', { name: 'Complete program' })).toBeDisabled()
  })

  test('Applicant - the correction is not shown while the request is still with the reviewer', async ({ applicantRequest, applicantPage }) => {
    for (const prompt of await promptsByKey(applicantRequest.graphql, appRequestId, 'other_cats_vaccines_prompt')) {
      expect(prompt.invalidated).toEqual(false)
      expect(prompt.invalidatedReason).toBeNull()
      expect(prompt.invalidatedByPromptKey).toBeNull()
      expect(prompt.awaitingCorrection).toEqual(false)
      expect(prompt.correctionsCaused).toEqual([])
    }

    await applicantPage.goto('/dashboards/applicant')
    const card = applicantPage.locator(periodCardSelector, { hasText: periodName })
    await expect(card).toBeVisible()
    await expect(card.getByText('Needs corrections')).toHaveCount(0)
    await expect(card.getByText('Make corrections')).toHaveCount(0)
    await expect(card.getByText(vaccineReason)).toHaveCount(0)
  })

  test('Applicant - returning the request reveals the correction, and its link opens the prompt', async ({ suRequest, applicantRequest, applicantPage }) => {
    await expectAction(suRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })

    const vaccines = await promptsByKey(applicantRequest.graphql, appRequestId, 'other_cats_vaccines_prompt')
    for (const prompt of vaccines) {
      expect(prompt.invalidated).toEqual(true)
      expect(prompt.invalidatedReason).toEqual(vaccineReason)
    }

    await applicantPage.goto('/dashboards/applicant')
    const card = applicantPage.locator(periodCardSelector, { hasText: periodName })
    await expect(card.getByText('Needs corrections')).toBeVisible()
    await expect(card.getByText(vaccineReason)).toBeVisible()
    await card.getByText('Make corrections').click()
    await expect(applicantPage).toHaveURL(new RegExp(`/requests/${appRequestId}/apply/(${vaccines.map(p => p.id).join('|')})$`))
    await expect(applicantPage.getByText(vaccineReason)).toBeVisible()
    await expect(applicantPage.getByText('Page not Found')).toHaveCount(0)

    // a shared prompt has a row per requirement that uses it and the navigation shows one; a link to any of them opens the question
    for (const prompt of vaccines) {
      await applicantPage.goto(`/requests/${appRequestId}/apply/${prompt.id}`)
      await expect(applicantPage.getByText(vaccineReason)).toBeVisible()
      await expect(applicantPage.getByText('Page not Found')).toHaveCount(0)
    }
    // a row that is not on the request is still an error
    await applicantPage.goto(`/requests/${appRequestId}/apply/999999999`)
    await expect(applicantPage.getByText('Page not Found')).toBeVisible()
  })

  test('Applicant - a link to a duplicate row of a shared prompt opens the row the navigation shows', async ({ applicantRequest, applicantPage }) => {
    // which_state_prompt is read by both programs, so it has a row under each: the first is the one the navigation
    // carries (AVAILABLE) and the other is a duplicate (REQUEST_DUPE) that used to show a 404 inside the apply layout
    const rows = await rowsByKey(applicantRequest.graphql, appRequestId, 'which_state_prompt')
    const shown = rows.filter(r => r.visibility === 'AVAILABLE')
    const dupes = rows.filter(r => r.visibility !== 'AVAILABLE')
    expect(shown, JSON.stringify(rows)).toHaveLength(1)
    expect(dupes.length, JSON.stringify(rows)).toBeGreaterThan(0)
    for (const dupe of dupes) {
      expect(dupe.id).not.toEqual(shown[0].id)
      await applicantPage.goto(`/requests/${appRequestId}/apply/${dupe.id}`)
      await expect(applicantPage).toHaveURL(new RegExp(`/requests/${appRequestId}/apply/${shown[0].id}$`))
      await expect(applicantPage.locator('#prompt-title')).toBeVisible()
      await expect(applicantPage.getByText('Page not Found')).toHaveCount(0)
    }
  })

  test('Applicant - a correction the applicant causes shows immediately', async ({ applicantRequest, applicantPage }) => {
    const [state] = await promptsByKey(applicantRequest.graphql, appRequestId, 'which_state_prompt')
    await expectAction(applicantRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: state.id, data: { state: 'WA', stateName: 'Washington' } })

    const yard = await promptsByKey(applicantRequest.graphql, appRequestId, 'have_yard_prompt')
    expect(yard.some(p => p.invalidated && p.invalidatedReason === yardReason), JSON.stringify(yard)).toEqual(true)

    // have_yard_prompt has a duplicate row too (a PREQUAL and a QUALIFICATION requirement read it), and now it is
    // invalidated: whichever row a link names, the applicant lands on the question and never on a 404
    const yardRows = await rowsByKey(applicantRequest.graphql, appRequestId, 'have_yard_prompt')
    expect(new Set(yardRows.map(r => r.id)).size, JSON.stringify(yardRows)).toBeGreaterThan(1)
    const yardShown = yardRows.find(r => r.visibility === 'AVAILABLE')
    expect(yardShown, JSON.stringify(yardRows)).toBeDefined()
    for (const row of yardRows) {
      await applicantPage.goto(`/requests/${appRequestId}/apply/${row.id}`)
      await expect(applicantPage).toHaveURL(new RegExp(`/requests/${appRequestId}/apply/${yardShown!.id}$`))
      await expect(applicantPage.getByText(yardReason)).toBeVisible()
      await expect(applicantPage.getByText('Page not Found')).toHaveCount(0)
    }
  })
})
