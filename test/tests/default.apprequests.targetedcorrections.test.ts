import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, expectRefused, requestAction, updatePromptMutation } from './complex.flow.js'
import { activityLog, correctionsState, row, rows, savePrompt, saveRefused } from './corrections.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * Targeted corrections: a reviewer's "unsatisfactory" invalidates the applicant's vaccine upload, and instead of
 * returning the whole request the reviewer releases just that correction. The request never leaves SUBMITTED. The
 * applicant can save the invalidated answer and nothing else, once; saving it closes the release and sends the
 * reviewer's check back for another look.
 */
const vaccineReason = 'One or more vaccination documents are invalid. Please re-upload.'

test.describe.serial('Targeted corrections keep the request in review', { tag: '@default' }, () => {
  const stamp = Date.now()
  const openDate = DateTime.now().setZone('America/Chicago').minus({ days: 1 }).toISO()
  const closeDate = DateTime.now().setZone('America/Chicago').plus({ days: 1 }).toISO()
  let appRequestId = 0

  const doc = (i: number, name = `doc${i}.pdf`) => ({ _type: 'UploadInfo', name, mime: 'application/pdf', size: 100, multipartIndex: i })
  const answers = new Map<string, Map<string, any>>([
    ...promptMapApplicantQualified,
    ['other_cats_prompt', new Map([['other_cats', { hasOtherCats: true }]])],
    ['other_cats_vaccines_prompt', new Map([['docs', { distemperDoc: doc(0), rabiesDoc: doc(1), felineLeukemiaDoc: doc(2), felineHIVDoc: doc(3) }]])]
  ])

  const releaseLog = async (graphql: Parameters<typeof correctionsState>[0]) => (await activityLog(graphql, appRequestId, ['Requested', 'Completed']))
    .filter(a => a.description === 'Corrections from applicant' || a.description === 'Corrections requested from applicant')

  async function listedAsWaitingOnApplicant (graphql: Parameters<typeof correctionsState>[0]) {
    const { appRequests } = await graphql<{ appRequests: { id: string }[] }>('query ($ids: [ID!]) { appRequests(filter: { ids: $ids, correctionsRequested: true }) { id } }', { ids: [appRequestId] })
    return appRequests.length === 1
  }

  test('Applicant - answer with other cats and submit', async ({ suRequest, applicantRequest }) => {
    const { createPeriod } = await suRequest.graphql<{ createPeriod: { period: { id: number } } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: `Targeted Corrections Period ${stamp}`, code: `TCORR${stamp}`, openDate, closeDate })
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

  test('Reviewer - nothing to release until an answer is invalidated', async ({ reviewerRequest }) => {
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.applicableActions.requestCorrections).toEqual(true)
    expect(state.actions.requestCorrections).toEqual(false)
    expect(state.correctionsOutstanding).toEqual([])
    await expectRefused(reviewerRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
    expect(await releaseLog(reviewerRequest.graphql)).toEqual([])
  })

  test('Reviewer - an invalidated upload is listed but not sent until released', async ({ reviewerRequest, applicantRequest }) => {
    const review = row(await correctionsState(reviewerRequest.graphql, appRequestId), 'vaccine_review_prompt')
    const data = { distemper: { satisfactory: false }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: review.id, data })

    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsRequestedAt).toBeNull()
    expect(state.actions.requestCorrections).toEqual(true)
    expect(state.correctionsOutstanding).toHaveLength(1)
    expect(state.correctionsOutstanding[0]).toMatchObject({ promptKey: 'other_cats_vaccines_prompt', state: 'NOT_CORRECTED', reason: vaccineReason, programsHeld: ['Adopt a Cat'] })
    expect(await listedAsWaitingOnApplicant(reviewerRequest.graphql)).toEqual(false)

    // the applicant is told nothing and can change nothing
    const applicant = await correctionsState(applicantRequest.graphql, appRequestId)
    expect(applicant.actions.viewCorrectionsUI).toEqual(false)
    expect(applicant.correctionsOutstanding).toEqual([])
    for (const prompt of rows(applicant, 'other_cats_vaccines_prompt')) {
      expect(prompt.invalidated).toEqual(false)
      expect(prompt.actions.update).toEqual(false)
    }
    // and cannot release it to themselves
    await expectRefused(applicantRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
  })

  test('Reviewer - releasing the correction opens only that answer to the applicant', async ({ reviewerRequest, applicantRequest }) => {
    await expectAction(reviewerRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })

    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.correctionsRequestedAt).not.toBeNull()
    // already released, so not offered again
    expect(state.actions.requestCorrections).toEqual(false)
    expect(await listedAsWaitingOnApplicant(reviewerRequest.graphql)).toEqual(true)
    const logged = await releaseLog(reviewerRequest.graphql)
    expect(logged.map(a => [a.action, a.description, a.user.login])).toEqual([['Requested', 'Corrections from applicant', 'reviewer']])
    // the applicant cannot read the log
    expect(await activityLog(applicantRequest.graphql, appRequestId)).toEqual([])

    const applicant = await correctionsState(applicantRequest.graphql, appRequestId)
    expect(applicant.actions.viewCorrectionsUI).toEqual(true)
    // still not the applicant's request to edit freely
    expect(applicant.actions.viewApplyUI).toEqual(false)
    const vaccines = rows(applicant, 'other_cats_vaccines_prompt')
    expect(vaccines.some(p => p.actions.update)).toEqual(true)
    for (const prompt of vaccines) {
      expect(prompt.invalidated).toEqual(true)
      expect(prompt.invalidatedReason).toEqual(vaccineReason)
    }
    // every other answer stays read-only, whether it feeds this program or another
    const editable = new Set(applicant.prompts.filter(p => p.actions.update).map(p => p.key))
    expect([...editable]).toEqual(['other_cats_vaccines_prompt'])
    await saveRefused(applicantRequest.graphql, appRequestId, 'other_cats_prompt', { hasOtherCats: false })
    await saveRefused(applicantRequest.graphql, appRequestId, 'have_yard_prompt', { haveYard: false })
  })

  test('Applicant - the dashboard and corrections screen offer the correction', async ({ applicantPage }) => {
    await applicantPage.goto(`/requests/${appRequestId}/corrections`)
    await expect(applicantPage.getByRole('heading', { name: 'Corrections requested', level: 2 })).toBeVisible()
    await expect(applicantPage.getByText(vaccineReason)).toBeVisible()
    await expect(applicantPage.getByText('Needs correction')).toBeVisible()
    await applicantPage.getByRole('link', { name: 'Make correction' }).click()
    await expect(applicantPage).toHaveURL(new RegExp(`/requests/${appRequestId}/corrections/\\d+$`))
    await expect(applicantPage.getByRole('button', { name: 'Save correction' })).toBeVisible()
  })

  test('Reviewer - the review screen says it is waiting on the applicant', async ({ reviewerPage }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/adopt_a_cat_program`)
    const notice = reviewerPage.locator('.corrections-outstanding')
    await expect(notice).toContainText('Waiting on the applicant for corrections')
    await expect(notice).toContainText('The applicant has not saved anything yet.')
    await expect(notice).toContainText('not corrected yet')
  })

  test('Applicant - saving the correction hands it back and closes the release', async ({ applicantRequest, reviewerRequest }) => {
    const corrected = { distemperDoc: doc(0, 'distemper-corrected.pdf'), rabiesDoc: doc(1), felineLeukemiaDoc: doc(2), felineHIVDoc: doc(3) }
    await savePrompt(applicantRequest.graphql, appRequestId, 'other_cats_vaccines_prompt', corrected)

    const applicant = await correctionsState(applicantRequest.graphql, appRequestId)
    expect(applicant.phase).toEqual('SUBMITTED')
    expect(applicant.correctionsRequestedAt).toBeNull()
    expect(applicant.actions.viewCorrectionsUI).toEqual(false)
    expect(applicant.prompts.some(p => p.actions.update)).toEqual(false)
    // one save per correction: the answer is the reviewer's again
    await saveRefused(applicantRequest.graphql, appRequestId, 'other_cats_vaccines_prompt', corrected)

    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsOutstanding).toEqual([])
    for (const prompt of rows(state, 'other_cats_vaccines_prompt')) expect(prompt.invalidated).toEqual(false)
    // the changed upload sends the reviewer's check back for another look instead of leaving "unsatisfactory" standing
    expect(row(state, 'vaccine_review_prompt').invalidated).toEqual(true)
    expect(await listedAsWaitingOnApplicant(reviewerRequest.graphql)).toEqual(false)

    // the log shows the release, the applicant's corrected answer after it, and the release closing
    const logged = await releaseLog(reviewerRequest.graphql)
    expect(logged.map(a => [a.action, a.description, a.user.login])).toEqual([
      ['Requested', 'Corrections from applicant', 'reviewer'],
      ['Completed', 'Corrections requested from applicant', 'applicant']
    ])
    const saves = (await activityLog(reviewerRequest.graphql, appRequestId, ['Updated']))
      .filter(a => a.user.login === 'applicant' && Number(a.id) > Number(logged[0].id) && Number(a.id) < Number(logged[1].id))
    expect(saves).toHaveLength(1)
    expect(saves[0].description).toBeTruthy()
  })

  test('Reviewer - rejecting the correction again needs a new release', async ({ reviewerRequest, applicantRequest }) => {
    const review = row(await correctionsState(reviewerRequest.graphql, appRequestId), 'vaccine_review_prompt')
    const data = { distemper: { satisfactory: true }, rabies: { satisfactory: false }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: review.id, data })

    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsRequestedAt).toBeNull()
    expect(state.actions.requestCorrections).toEqual(true)
    const applicant = await correctionsState(applicantRequest.graphql, appRequestId)
    expect(applicant.prompts.some(p => p.actions.update)).toEqual(false)

    // accepting the records instead clears the correction without the applicant being involved at all
    const accepted = { distemper: { satisfactory: true }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: review.id, data: accepted })
    const settled = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(settled.correctionsOutstanding).toEqual([])
    expect(settled.actions.requestCorrections).toEqual(false)
    // nothing was released the second time, so the log still shows the one release
    expect(await releaseLog(reviewerRequest.graphql)).toHaveLength(2)
  })
})
