import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, expectRefused, requestAction, seededPeriodId, type Graphql } from './complex.flow.js'
import { correctionsState, rows, savePrompt } from './corrections.flow.js'
import { promptMapApplicantQualified } from './complex.promptdata.js'

/**
 * A request returned to the applicant is out of the reviewers' hands until it is resubmitted. The return keeps a
 * snapshot of the version that was in review, and `reclaimFromApplicant` takes the request back:
 *
 * - SUBMIT_CURRENT: the applicant could submit it as it stands, so their current answers go into review
 * - RESTORE_UNCHANGED: it cannot be submitted, but the applicant changed nothing, so it goes back as it was
 * - REVERT_DISCARD: it cannot be submitted and the applicant changed answers, so the snapshot is restored and the
 *   changes are lost - which the reviewer has to confirm with `discardChanges`
 *
 * One request is walked through all three. What makes it unsubmittable without the applicant touching it is the cat
 * review sending `current_catowner_prompt` back before the return.
 */
const catOwner = 'current_catowner_prompt'
const catReview = 'review_applicant_cat_info_prompt'
const residenceReview = 'review_applicant_state_residence_info_prompt'
const dogOwner = 'previous_dogowner_prompt'
const catOwnerAnswer = promptMapApplicantQualified.get(catOwner)!.get('pass_0')
const dogOwnerAnswer = promptMapApplicantQualified.get(dogOwner)!.get('pass_0')
const catReviewAcceptable = { previousCatAcceptable: true, currentCatAcceptable: true, livingSpaceAcceptable: true, allergyAcceptable: true, microchipAgree: true }

type ReclaimState = { phase: string, status: string, reclaimOutcome: string | null, returnedToApplicantAt: string | null, data: Record<string, any>, actions: { reclaimFromApplicant: boolean }, applicableActions: { reclaimFromApplicant: boolean }, applications: { programKey: string, workflowStage: { key: string } | null }[] }
/** undefined when the viewer cannot see the request at all */
async function reclaimState (graphql: Graphql, appRequestId: number) {
  const response = await graphql<{ appRequests?: ReclaimState[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) {
      appRequests(filter: { ids: $ids }) {
        phase status reclaimOutcome returnedToApplicantAt data
        actions { reclaimFromApplicant } applicableActions { reclaimFromApplicant }
        applications { programKey workflowStage { key } }
      }
    }
  `, { ids: [appRequestId] })
  if (!response.appRequests) throw new Error(`reclaim state query failed: ${JSON.stringify(response.errors)}`)
  return response.appRequests[0] as ReclaimState | undefined
}

const reclaimMutation = `
  mutation ($appRequestId: ID!, $discardChanges: Boolean) {
    reclaimFromApplicant(appRequestId: $appRequestId, discardChanges: $discardChanges) { success reclaimOutcome messages { message arg } }
  }
`
async function reclaim (graphql: Graphql, appRequestId: number, discardChanges?: boolean) {
  const response = await graphql<any>(reclaimMutation, { appRequestId, discardChanges })
  expect(response.errors, `reclaimFromApplicant: ${JSON.stringify(response.errors)}`).toBeUndefined()
  return response.reclaimFromApplicant as { success: boolean, reclaimOutcome: string | null, messages: { message: string, arg: string | null }[] }
}

async function expectNotReclaimable (graphql: Graphql, appRequestId: number) {
  const state = await reclaimState(graphql, appRequestId)
  expect(state?.actions.reclaimFromApplicant ?? false).toEqual(false)
  expect(state?.reclaimOutcome ?? null).toBeNull()
  await expectRefused(graphql, 'reclaimFromApplicant', reclaimMutation, { appRequestId })
}

test.describe.serial('A reviewer reclaims a request that was returned to the applicant', { tag: '@complex' }, () => {
  // the seeded period allows one request per applicant and the other complex specs use applicant through applicant8 in it
  test.use({ login: 'applicant9' })
  let appRequestId = 0

  test('A request that has never been submitted cannot be taken from the applicant', async ({ adminRequest, request, reviewerRequest }) => {
    const { createAppRequest } = await request.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation ($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant9', periodId: await seededPeriodId(adminRequest.graphql) })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(request.graphql, appRequestId, promptMapApplicantQualified)
    expect((await reclaimState(request.graphql, appRequestId))!.status).toEqual('READY_TO_SUBMIT')
    await expectNotReclaimable(reviewerRequest.graphql, appRequestId)
  })

  test('Nor can one that is in review, and the applicant can never reclaim their own', async ({ request, reviewerRequest, suRequest }) => {
    await expectAction(request.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
    // the cat review comes after the residence review; sending the current-cat answer back leaves the request awaiting a correction
    await savePrompt(suRequest.graphql, appRequestId, residenceReview, { residencyInfoAcceptable: true })
    await savePrompt(suRequest.graphql, appRequestId, catReview, { ...catReviewAcceptable, currentCatAcceptable: false })
    await expectNotReclaimable(reviewerRequest.graphql, appRequestId)

    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    await expectNotReclaimable(request.graphql, appRequestId)
  })

  test('RESTORE_UNCHANGED - the applicant did nothing, so it goes back into review as it was', async ({ reviewerRequest }) => {
    let state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('STARTED')
    expect(state.status).not.toEqual('READY_TO_SUBMIT')
    expect(state.actions.reclaimFromApplicant).toEqual(true)
    expect(state.applicableActions.reclaimFromApplicant).toEqual(true)
    expect(state.returnedToApplicantAt).not.toBeNull()
    expect(state.reclaimOutcome).toEqual('RESTORE_UNCHANGED')

    const response = await reclaim(reviewerRequest.graphql, appRequestId)
    expect(response.success, JSON.stringify(response.messages)).toEqual(true)
    expect(response.reclaimOutcome).toEqual('RESTORE_UNCHANGED')

    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.returnedToApplicantAt).toBeNull()
    expect(state.data[catReview]).toEqual({ ...catReviewAcceptable, currentCatAcceptable: false })
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(true)
    // the snapshot is gone with the reclaim
    await expectNotReclaimable(reviewerRequest.graphql, appRequestId)
  })

  test('REVERT_DISCARD - the applicant changed an answer but left it unsubmittable, so discarding has to be confirmed', async ({ request, reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    await savePrompt(request.graphql, appRequestId, dogOwner, { ...dogOwnerAnswer, details: 'Owned a beagle' })

    let state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.status).not.toEqual('READY_TO_SUBMIT')
    expect(state.reclaimOutcome).toEqual('REVERT_DISCARD')

    const unconfirmed = await reclaim(reviewerRequest.graphql, appRequestId)
    expect(unconfirmed.success).toEqual(false)
    expect(unconfirmed.messages.map(m => m.arg)).toContain('discardChanges')
    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('STARTED')
    expect(state.data[dogOwner].details).toEqual('Owned a beagle')
    expect(state.actions.reclaimFromApplicant).toEqual(true)

    const confirmed = await reclaim(reviewerRequest.graphql, appRequestId, true)
    expect(confirmed.success, JSON.stringify(confirmed.messages)).toEqual(true)
    expect(confirmed.reclaimOutcome).toEqual('REVERT_DISCARD')
    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.data[dogOwner]).toEqual(dogOwnerAnswer)
    expect(state.data[catReview]).toEqual({ ...catReviewAcceptable, currentCatAcceptable: false })
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(true)
  })

  test('SUBMIT_CURRENT - the applicant left it submittable, so their answers go into review', async ({ request, reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    await savePrompt(request.graphql, appRequestId, catOwner, { ...catOwnerAnswer, count: 1 })
    await savePrompt(request.graphql, appRequestId, dogOwner, { ...dogOwnerAnswer, details: 'Owned a beagle' })

    let state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.status).toEqual('READY_TO_SUBMIT')
    expect(state.reclaimOutcome).toEqual('SUBMIT_CURRENT')

    const response = await reclaim(reviewerRequest.graphql, appRequestId)
    expect(response.success, JSON.stringify(response.messages)).toEqual(true)
    expect(response.reclaimOutcome).toEqual('SUBMIT_CURRENT')
    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.data[dogOwner].details).toEqual('Owned a beagle')
    expect(state.data[catOwner].count).toEqual(1)
    // reviewed again as a resubmission is
    for (const app of state.applications) expect(app.workflowStage, app.programKey).toBeNull()
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(false)
  })

  test('Once the applicant resubmits, there is nothing left to reclaim', async ({ request, reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    expect((await reclaimState(reviewerRequest.graphql, appRequestId))!.actions.reclaimFromApplicant).toEqual(true)
    await expectAction(request.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
    await expectNotReclaimable(reviewerRequest.graphql, appRequestId)
  })
})
