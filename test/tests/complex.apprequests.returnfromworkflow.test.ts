import { expect, test } from './fixtures.js'
import { promptMapApproveReviewerQualified, promptMapReviewerQualified } from './complex.promptdata.js'
import { answerAvailable, application, applicationAction, expectAction, expectRefused, getState, requestAction, requirement, seededPeriodId, submitQualifiedRequest, updatePromptMutation, type Graphql, type State } from './complex.flow.js'

/**
 * Returning a request to the applicant lets them change any pre-submit answer, so the review has to be done again.
 * The return therefore takes every application out of its blocking workflow stage. Left in a stage, a resubmitted
 * application resumed there, where the PREAPPROVAL and APPROVAL requirements are no longer evaluated and their prompts
 * are locked: the review stood on answers it never saw and nobody could look again.
 *
 * The dog application is advanced into its one blocking stage and that stage is answered. The applicant then changes
 * `previous_dogowner_prompt`, which declares `invalidUponChange` on the reviewer's `review_applicant_dog_info_prompt`.
 */
const dog = 'adopt_a_dog_program'
const dogStage = 'approve_reviewer_exercise_exemption_adopt_a_dog_workflow'
const dogStageRequirement = 'approve_reviewer_exercise_exemption_workflow_req'
const dogReviewPrompt = 'review_applicant_dog_info_prompt'
const reviewPhases = ['PREAPPROVAL', 'APPROVAL', 'REVIEW_IN_PROGRESS']

const overrideInvalidatedMutation = `
  mutation UpdatePrompt($promptId: ID!, $data: JsonData!) {
    updatePrompt(promptId: $promptId, data: $data, validateOnly: false, overrideInvalidated: true) { success messages { message arg } }
  }
`

const dogPrompt = (state: State, key: string) => application(state, dog).requirements.flatMap(r => r.prompts).find(p => p.key === key && p.visibility === 'AVAILABLE')!

async function isInvalidated (graphql: Graphql, appRequestId: number, promptId: number) {
  const response = await graphql<{ appRequests?: { applications: { requirements: { prompts: { id: number, invalidated: boolean }[] }[] }[] }[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) { appRequests(filter: { ids: $ids }) { applications { requirements { prompts { id invalidated } } } } }
  `, { ids: [appRequestId] })
  if (!response.appRequests) throw new Error(`prompts query failed: ${JSON.stringify(response.errors)}`)
  const prompt = response.appRequests[0].applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.id === promptId)
  expect(prompt, `prompt ${promptId} should be on the request`).toBeDefined()
  return prompt!.invalidated
}

test.describe.serial('Returning to the applicant from blocking workflow restarts the review', { tag: '@complex' }, () => {
  // the seeded period allows one request per applicant and the other complex specs already use applicant through applicant4 in it
  test.use({ login: 'applicant5' })
  let appRequestId = 0
  let dogApplicationId = ''

  test('Applicant - qualify for all three programs and submit', async ({ adminRequest, request }) => {
    appRequestId = await submitQualifiedRequest(request.graphql, 'applicant5', await seededPeriodId(adminRequest.graphql))
  })

  test('Reviewer - approve the dog application, advance it into its blocking stage and answer the stage', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, promptMapReviewerQualified)
    let state = await getState(reviewerRequest.graphql, appRequestId)
    dogApplicationId = application(state, dog).id
    expect(application(state, dog).phase).toEqual('READY_FOR_WORKFLOW')

    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: dogApplicationId })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, dog).phase).toEqual('WORKFLOW_BLOCKING')
    expect(application(state, dog).workflowStage?.key).toEqual(dogStage)

    await answerAvailable(reviewerRequest.graphql, appRequestId, promptMapApproveReviewerQualified)
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(requirement(state, dog, dogStageRequirement).status).toEqual('MET')
    expect(application(state, dog).workflowStage?.key).toEqual(dogStage)
  })

  test('Reviewer - returning to the applicant takes every application out of its workflow stage', async ({ reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    const state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('STARTED')
    for (const app of state.applications) {
      expect(app.workflowStage, app.programKey).toBeNull()
      expect(app.phase, app.programKey).toEqual('READY_TO_SUBMIT')
    }
  })

  test('Applicant - change an answer the dog review rested on and resubmit', async ({ request }) => {
    const state = await getState(request.graphql, appRequestId)
    const previousDogOwner = dogPrompt(state, 'previous_dogowner_prompt')
    expect(previousDogOwner.actions.update).toEqual(true)
    await expectAction(request.graphql, 'updatePrompt', updatePromptMutation, { promptId: previousDogOwner.id, data: { owned: true, details: 'Owned a beagle, not a pitbull' } })
    await expectAction(request.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - the resubmitted dog application is back in review, not in its workflow stage', async ({ reviewerRequest }) => {
    const state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('SUBMITTED')
    const dogApp = application(state, dog)
    expect(dogApp.workflowStage).toBeNull()
    expect(reviewPhases, `dog application is ${dogApp.phase}`).toContain(dogApp.phase)

    // the review prompt the applicant's change invalidated can be answered again, and holds the application until it is
    const reviewPrompt = dogPrompt(state, dogReviewPrompt)
    expect(reviewPrompt.actions.update).toEqual(true)
    expect(await isInvalidated(reviewerRequest.graphql, appRequestId, reviewPrompt.id)).toEqual(true)
    await expectRefused(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: dogApplicationId })
  })

  test('Reviewer - confirming the review lets the application advance, and the stage answer is still on file', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    const reviewPrompt = dogPrompt(state, dogReviewPrompt)
    const [reviewData] = promptMapReviewerQualified.get(dogReviewPrompt)!.values()
    await expectAction(reviewerRequest.graphql, 'updatePrompt', overrideInvalidatedMutation, { promptId: reviewPrompt.id, data: reviewData })
    expect(await isInvalidated(reviewerRequest.graphql, appRequestId, reviewPrompt.id)).toEqual(false)

    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, dog).phase).toEqual('READY_FOR_WORKFLOW')
    expect(application(state, dog).workflowStage).toBeNull()

    // advancing re-enters the same stage, which resolves against the answer given before the return
    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: dogApplicationId })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, dog).workflowStage?.key).toEqual(dogStage)
    expect(requirement(state, dog, dogStageRequirement).status).toEqual('MET')
    expect(application(state, dog).phase).toEqual('READY_FOR_WORKFLOW')

    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: dogApplicationId })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, dog).phase).toEqual('REVIEW_COMPLETE')
    expect(application(state, dog).workflowStage).toBeNull()
  })
})
