import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, application, applicationAction, expectAction, getState, requestAction, requirement, updatePromptMutation, type Graphql, type State } from './complex.flow.js'

/**
 * A program screened out before submission is settled the moment it fails, so a reviewer may mark its review complete
 * with requirements still PENDING. Doing so must not freeze those unanswered questions for everyone else: a lock is per
 * prompt key across the whole request, so an application may only lock the prompts of requirements it resolved.
 *
 * Application Management & Support is opted out of and shares assess_reccomendation_lettern_req with the two programs
 * applied for, Software Development and Operations & Infrastructure. Its only workflow stage is non-blocking, so one
 * advance takes it to REVIEW_COMPLETE. Once an eligible program has answered the shared question and moved on, the
 * question does lock for every program.
 */
const swdev = 'software_development'
const ops = 'operations_infrastructure'
const screenedOut = 'application_management_support'
const sharedRequirement = 'assess_reccomendation_lettern_req'
const sharedPrompt = 'assess_reccomendation_letter_prompt'
const optOut = { optOut: true, optInUnderstand: false, optOutUnderstand: true }
const optOutPromptKeys = ['project_management_opt_out_prompt', 'application_management_opt_out_prompt', 'help_desk_opt_out_prompt']
const applicantAnswers = new Map<string, Map<string, any>>([
  ['pre_qual_prompt', new Map([['pass', { gpa: 3.5, availability: true, acknowledgeExpectations: true }]])],
  ['pre_qual_user_info_prompt', new Map([['pass', { correct: true }]])],
  ['future_communication_opt_in_prompt', new Map([['pass', { optIn: true }]])],
  ['data_related_puzzle_prompt', new Map([['pass', { puzzleAnswer: 'Join the two tables on the shared key.' }]])],
  ['outside_class_example_prompt', new Map([['pass', { outsideClassExample: true, description: 'Built a scheduling app for a student club.' }]])],
  ['critical_thinking_prompt', new Map([['pass', { criticalThinkingAnswer: 'Profile first, then optimize the slowest query.' }]])],
  ['help_desk_weekend_availability_prompt', new Map([['pass', { weekendAvailable: true }]])],
  ['written_automation_prompt', new Map([['pass', { hasWrittenAutomation: true, writtenAutomation: 'A nightly backup script.' }]])],
  ['investigated_future_career_prompt', new Map([['pass', { interestInCareer: 'Keeping systems running.' }]])],
  // no multipart parts are sent, so preProcessData stores the upload info as-is
  ['reccomendation_letter_prompt', new Map([['pass', { reccomendationLetter: { _type: 'UploadInfo', multipartIndex: 0, name: 'letter.pdf', mime: 'application/pdf', size: 1024 } }]])]
])
// everything a reviewer owes the two eligible programs apart from the shared question
const remainingReviewerAnswers = new Map<string, Map<string, any>>([
  ['assess_data_related_puzzle_prompt', new Map([['pass', { score: 'Good' }]])],
  ['assess_outside_class_example_prompt', new Map([['pass', { showCriticalThinking: true, explanation: 'Clear example.' }]])],
  ['assess_critical_thinking_prompt', new Map([['pass', { realIssue: true, feasable: true }]])],
  ['verify_reccomendation_letter_prompt', new Map([['pass', { authentic: true, addressesTechnicalSkills: true, relationship: 'Professor' }]])]
])
const sharedPromptOf = (state: State, programKey: string) => requirement(state, programKey, sharedRequirement).prompts.find(p => p.key === sharedPrompt)!

const timeZone = 'America/Chicago'
const openDate = '2025-07-01T00:00:00.000-05:00'
const closeDate = DateTime.now().plus({ days: 1 }).setZone(timeZone).set({ millisecond: 0 }).toISO()
async function createPeriod (graphql: Graphql, name: string, code: string) {
  const { createPeriod } = await graphql<{ createPeriod: { period: { id: string } } }>(`
    mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
      createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
    }
  `, { name, code, openDate, closeDate })
  const periodId = String(createPeriod.period.id)
  await graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
  return periodId
}

test.describe.serial('Completing an ineligible program does not lock questions it never answered', { tag: '@rc' }, () => {
  let periodId = ''
  let appRequestId = 0

  test('Admin - open a period for this spec', async ({ adminRequest }) => {
    periodId = await createPeriod(adminRequest.graphql, '2025 ineligible program lock', 'INELIGIBLE_LOCK')
  })

  test('Applicant - apply to two programs, opt out of the rest and submit', async ({ applicantRequest }) => {
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation ($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, applicantAnswers)
    const before = await getState(applicantRequest.graphql, appRequestId)
    for (const key of optOutPromptKeys) {
      const prompt = before.applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.key === key)!
      const response = await applicantRequest.graphql<{ updatePrompt?: { success: boolean }, errors?: { message: string }[] }>(updatePromptMutation, { promptId: prompt.id, data: optOut })
      expect(response.errors, key).toBeUndefined()
      expect(response.updatePrompt!.success, key).toEqual(true)
    }
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - mark the ineligible program complete before reviewing anything', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, screenedOut).status).toEqual('INELIGIBLE')
    expect(application(state, screenedOut).phase).toEqual('READY_FOR_WORKFLOW')
    // its review question was never reached, and is shared with the eligible programs
    for (const program of [screenedOut, swdev, ops]) expect(requirement(state, program, sharedRequirement).status, program).toEqual('PENDING')

    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: application(state, screenedOut).id })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, screenedOut).phase).toEqual('REVIEW_COMPLETE')
    // the completed program's own copy is closed, along with what decided it
    expect(sharedPromptOf(state, screenedOut).actions.update).toEqual(false)
    expect(requirement(state, screenedOut, 'application_management_opt_out_req').prompts.find(p => p.key === 'application_management_opt_out_prompt')!.actions.update).toEqual(false)
  })

  test('Reviewer - the eligible programs can still answer the question they share with the completed one', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    for (const program of [swdev, ops]) expect(sharedPromptOf(state, program).actions.update, program).toEqual(true)

    const response = await reviewerRequest.graphql<{ updatePrompt?: { success: boolean, messages: { message: string }[] }, errors?: { message: string }[] }>(updatePromptMutation, { promptId: sharedPromptOf(state, swdev).id, data: { score: 'Good' } })
    expect(response.errors, JSON.stringify(response.errors)).toBeUndefined()
    expect(response.updatePrompt!.success, response.updatePrompt!.messages.map(m => m.message).join('; ')).toEqual(true)

    state = await getState(reviewerRequest.graphql, appRequestId)
    // one answer for every program that shares it, and still open to correction while both are in review
    for (const program of [swdev, ops]) {
      expect(requirement(state, program, sharedRequirement).status, program).toEqual('MET')
      expect(sharedPromptOf(state, program).actions.update, program).toEqual(true)
    }
    expect(application(state, screenedOut).phase).toEqual('REVIEW_COMPLETE')
  })

  test('Reviewer - an eligible program that finishes review locks the shared question for every program', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, remainingReviewerAnswers)
    let state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, swdev).phase).toEqual('READY_FOR_WORKFLOW')
    // operations is still mid-review, so nothing but a lock would close its copy of the shared question
    expect(application(state, ops).phase).not.toEqual('READY_FOR_WORKFLOW')

    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: application(state, swdev).id })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, swdev).workflowStage?.key).toEqual('software_development_blocking_second_eyes')
    for (const program of [swdev, ops, screenedOut]) expect(sharedPromptOf(state, program).actions.update, program).toEqual(false)
    // what operations does not share is untouched
    expect(requirement(state, ops, 'evidence_automation_req').prompts.find(p => p.key === 'evidence_automation_prompt')!.actions.update).toEqual(true)
  })
})
