import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, requestAction, seededPeriodId, submitQualifiedRequest, type Graphql } from './complex.flow.js'
import { CONFIRM_REASON_START, correctionsState, previewImpact, row, rows, savePrompt, saveRefused, saveRejected } from './corrections.flow.js'
import { promptMapApplicantQualified } from './complex.promptdata.js'

/**
 * A targeted correction may only change an answer that a single applicant requirement reads. `current_catowner_prompt`
 * is read by two (current cat owner, living space), so a reviewer who sends it back is told the request has to be
 * returned to the applicant, and corrections cannot be released for it.
 *
 * The same answer brought back by someone else's correction can be confirmed under the release but not changed, and
 * confirming it sets nothing else off. Here the correction is to `previous_catowner_prompt`, whose "never owned a cat"
 * disqualified cat and foster before submission and so made the cat answers behind it moot.
 */
const catOwner = 'current_catowner_prompt'
const catReview = 'review_applicant_cat_info_prompt'
const residenceReview = 'review_applicant_state_residence_info_prompt'
const catOwnerAnswer = promptMapApplicantQualified.get(catOwner)!.get('pass_0')
const previousCatOwner = 'previous_catowner_prompt'
const previousCatOwnerAnswer = promptMapApplicantQualified.get(previousCatOwner)!.get('pass_0')
const catReviewAcceptable = { previousCatAcceptable: true, currentCatAcceptable: true, livingSpaceAcceptable: true, allergyAcceptable: true, microchipAgree: true }

async function createRequest (graphql: Graphql, login: string, periodId: number) {
  const { createAppRequest } = await graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
    mutation ($login: String!, $periodId: ID!) {
      createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
    }
  `, { login, periodId })
  expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
  return createAppRequest.appRequest!.id
}

test.describe.serial('A correction too broad for the targeted flow needs a return to the applicant', { tag: '@complex' }, () => {
  // the seeded period allows one request per applicant and the other complex specs use applicant through applicant6 in it
  test.use({ login: 'applicant7' })
  let appRequestId = 0

  test('Applicant - qualify for every program and submit', async ({ adminRequest, request }) => {
    appRequestId = await submitQualifiedRequest(request.graphql, 'applicant7', await seededPeriodId(adminRequest.graphql))
  })

  test('Reviewer - sending back an answer two requirements read cannot be released as a correction', async ({ suRequest }) => {
    // the cat review comes after the residence review, and is only reached once that is answered
    await savePrompt(suRequest.graphql, appRequestId, residenceReview, { residencyInfoAcceptable: true })
    await savePrompt(suRequest.graphql, appRequestId, catReview, { ...catReviewAcceptable, currentCatAcceptable: false })
    const state = await correctionsState(suRequest.graphql, appRequestId)
    for (const prompt of rows(state, catOwner)) expect(prompt.invalidated).toEqual(true)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[catOwner, 'NEEDS_RETURN']])
    expect(state.actions.requestCorrections).toEqual(false)
    expect(row(state, catReview).correctionsCaused).toContainEqual(expect.objectContaining({ promptKey: catOwner, requiresReturn: true }))
  })

  test('Reviewer - the screen says the request must be returned', async ({ suPage }) => {
    await suPage.goto(`/requests/${appRequestId}/approve/adopt_a_cat_program`)
    const caused = suPage.locator('.corrections-caused')
    await expect(caused).toContainText('Return to applicant required')
    await expect(caused).toContainText('Return the request to the applicant')
    await expect(caused).not.toContainText('has not been told yet')
    await expect(suPage.locator('.corrections-outstanding')).toContainText('Return to applicant required')
  })

  test('Applicant - cannot change it while the request is in review', async ({ request }) => {
    await saveRefused(request.graphql, appRequestId, catOwner, { ...catOwnerAnswer, count: 1 })
  })

  test('Reviewer and applicant - after a return the applicant changes it as usual', async ({ suRequest, request }) => {
    await expectAction(suRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    const state = await correctionsState(request.graphql, appRequestId)
    expect(state.phase).toEqual('STARTED')
    expect(state.actions.viewCorrectionsUI).toEqual(false)
    await savePrompt(request.graphql, appRequestId, catOwner, { ...catOwnerAnswer, count: 1 })
  })
})


test.describe.serial('An answer too broad to change in place can still be confirmed when a correction brings it back', { tag: '@complex' }, () => {
  test.use({ login: 'applicant8' })
  let appRequestId = 0

  test('Applicant - answers everything, then says they never owned a cat and submits', async ({ adminRequest, request }) => {
    appRequestId = await createRequest(request.graphql, 'applicant8', await seededPeriodId(adminRequest.graphql))
    await answerAvailable(request.graphql, appRequestId, promptMapApplicantQualified)
    // disqualifies cat and foster before submission, making the cat answers behind it moot; dog keeps the request submittable
    await savePrompt(request.graphql, appRequestId, previousCatOwner, { ...previousCatOwnerAnswer, owned: false })
    await expectAction(request.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - sends the previous-cat answer back and releases it', async ({ suRequest }) => {
    await savePrompt(suRequest.graphql, appRequestId, residenceReview, { residencyInfoAcceptable: true })
    await savePrompt(suRequest.graphql, appRequestId, catReview, { ...catReviewAcceptable, previousCatAcceptable: false })
    const state = await correctionsState(suRequest.graphql, appRequestId)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[previousCatOwner, 'NOT_CORRECTED']])
    await expectAction(suRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
  })

  test('Applicant - correcting it brings the current-cat answer back to be confirmed', async ({ request }) => {
    const impact = await previewImpact(request.graphql, appRequestId, previousCatOwner, previousCatOwnerAnswer)
    expect(impact?.confirmPrompts.map(p => p.promptKey)).toContain(catOwner)
    expect(impact?.needsReturnPrompts).toEqual([])

    await savePrompt(request.graphql, appRequestId, previousCatOwner, previousCatOwnerAnswer)
    const prompt = row(await correctionsState(request.graphql, appRequestId), catOwner)
    expect(prompt.invalidated).toEqual(true)
    expect(prompt.invalidatedReason).toContain(CONFIRM_REASON_START)
    expect(prompt.actions.update).toEqual(true)
    expect(prompt.actions.confirmOnly).toEqual(true)
  })

  test('Applicant - can confirm it but not change it, and confirming sets nothing off', async ({ request, suRequest }) => {
    const messages = await saveRejected(request.graphql, appRequestId, catOwner, { ...catOwnerAnswer, count: 1 })
    expect(messages.join(' ')).toContain('can only be confirmed')

    await savePrompt(request.graphql, appRequestId, catOwner, catOwnerAnswer, { overrideInvalidated: true })
    for (const prompt of rows(await correctionsState(request.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(false)
    // the corrected previous-cat answer sent the cat review back; the confirmation, whose own invalidUponChange names the
    // same review, must not have run it - so the review is still attributed to the correction
    for (const prompt of rows(await correctionsState(suRequest.graphql, appRequestId), catReview)) {
      expect(prompt.invalidated).toEqual(true)
      expect(prompt.invalidatedByPromptKey).toEqual(previousCatOwner)
    }
  })
})
