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
    await expect(notice).toContainText('Correction required from the applicant')
    await expect(notice).toContainText(`${review.correctionsCaused[0].title}: ${vaccineReason}`)
    await expect(notice).toContainText('Review of Adopt a Cat cannot finish until this is corrected.')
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
  })

  test('Applicant - a correction the applicant causes shows immediately', async ({ applicantRequest }) => {
    const [state] = await promptsByKey(applicantRequest.graphql, appRequestId, 'which_state_prompt')
    await expectAction(applicantRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: state.id, data: { state: 'WA', stateName: 'Washington' } })

    const yard = await promptsByKey(applicantRequest.graphql, appRequestId, 'have_yard_prompt')
    expect(yard.some(p => p.invalidated && p.invalidatedReason === yardReason), JSON.stringify(yard)).toEqual(true)
  })
})
