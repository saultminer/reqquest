import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, application, expectAction, getState, requestAction, updatePromptMutation, type Graphql } from './complex.flow.js'
import { CONFIRM_REASON_START, correctionsState, previewImpact, row, rows, savePrompt, saveRefused } from './corrections.flow.js'

/**
 * What a targeted correction can set off. In Application Management the troubleshooting question has a follow-up
 * (`technical_troubleshooting_help_prompt`) that is only reached when the applicant says they had outside help, and
 * the reviewer's assessment can send the troubleshooting answer back for correction. Correcting it can therefore:
 *
 *   - reveal a follow-up the applicant never answered, which keeps the release open and the program held until they do;
 *   - bring back a follow-up they answered before changing their mind, which they are asked to confirm rather than
 *     have an answer from an abandoned path decide the requirement unseen.
 *
 * Both are announced by the dry run before the applicant saves.
 */
const appmgmt = 'application_management_support'
const optOut = { optOut: true, optInUnderstand: false, optOutUnderstand: true }
const optOutPromptKeys = ['operations_infrastructure_opt_out_prompt', 'software_dev_opt_out_prompt', 'project_management_opt_out_prompt', 'help_desk_opt_out_prompt']
const troubleshooting = (hadOutsideHelp: boolean, text = 'Bisected the failing deploy until one commit remained.') => ({ describeTechincalTroubleshooting: text, hadOutsideHelp })
const help = { describeHelp: 'A teammate pointed me at the deploy log.' }
const baseAnswers: [string, Map<string, any>][] = [
  ['pre_qual_prompt', new Map([['pass', { gpa: 3.5, availability: true, acknowledgeExpectations: true }]])],
  ['pre_qual_user_info_prompt', new Map([['pass', { correct: true }]])],
  ['future_communication_opt_in_prompt', new Map([['pass', { optIn: true }]])],
  ['help_desk_weekend_availability_prompt', new Map([['pass', { weekendAvailable: true }]])],
  ['support_communication_prompt', new Map([['pass', { describeSupportCommunication: 'Walked a user through a password reset by phone.' }]])],
  ['incident_response_prompt', new Map([['pass', { handledIncidents: false }]])],
  ['on_call_rotation_prompt', new Map([['pass', { joinRotation: false }]])],
  ['maintain_sys_documentation_prompt', new Map([['pass', { maintainSysDocumentation: false }]])],
  // no multipart parts are sent, so preProcessData stores the upload info as-is
  ['reccomendation_letter_prompt', new Map([['pass', { reccomendationLetter: { _type: 'UploadInfo', multipartIndex: 0, name: 'letter.pdf', mime: 'application/pdf', size: 1024 } }]])]
]
const unacceptable = { demonstrateTechincalTroubleshooting: false, complexity: 1 }
const troubleshootingReason = 'Troubleshooting was poorly described, make changes and resubmit'

const timeZone = 'America/Chicago'
const openDate = '2025-07-01T00:00:00.000-05:00'
const closeDate = DateTime.now().plus({ days: 1 }).setZone(timeZone).set({ millisecond: 0 }).toISO()

async function createRequest (graphql: Graphql, login: string, periodId: string, answers: Map<string, Map<string, any>>) {
  const { createAppRequest } = await graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
    mutation ($login: String!, $periodId: ID!) {
      createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
    }
  `, { login, periodId })
  expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
  const appRequestId = createAppRequest.appRequest!.id
  await answerAvailable(graphql, appRequestId, answers)
  const state = await getState(graphql, appRequestId)
  for (const key of optOutPromptKeys) {
    const prompt = state.applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.key === key)!
    await expectAction(graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: optOut })
  }
  return appRequestId
}

async function flagAndRelease (graphql: Graphql, appRequestId: number) {
  await savePrompt(graphql, appRequestId, 'assess_technical_troubleshooting_prompt', unacceptable)
  await expectAction(graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
}

test.describe.serial('A targeted correction can reveal or bring back a follow-up question', { tag: '@rc' }, () => {
  let periodId = ''
  let neverAnswered = 0
  let answeredThenLeft = 0

  test('Admin - open a period for this spec', async ({ adminRequest }) => {
    const { createPeriod } = await adminRequest.graphql<{ createPeriod: { period: { id: string } } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: '2025 correction cascade', code: 'CORRECTION_CASCADE', openDate, closeDate })
    periodId = String(createPeriod.period.id)
    await adminRequest.graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
  })

  test('Applicant - says no outside help, so the follow-up is never asked', async ({ applicantRequest }) => {
    neverAnswered = await createRequest(applicantRequest.graphql, 'applicant', periodId, new Map([...baseAnswers, ['technical_troubleshooting_prompt', new Map([['pass', troubleshooting(false)]])]]))
    const state = await correctionsState(applicantRequest.graphql, neverAnswered)
    expect(row(state, 'technical_troubleshooting_help_prompt').answered).toEqual(false)
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId: neverAnswered })
  })

  test('Reviewer - sends the troubleshooting answer back; only that answer opens', async ({ reviewerRequest, applicantRequest }) => {
    await flagAndRelease(reviewerRequest.graphql, neverAnswered)
    const state = await correctionsState(reviewerRequest.graphql, neverAnswered)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([['technical_troubleshooting_prompt', 'NOT_CORRECTED']])
    expect(state.correctionsOutstanding[0].reason).toEqual(troubleshootingReason)
    // the reviewer screen names the applicant answer the assessment sent back
    expect(row(state, 'assess_technical_troubleshooting_prompt').correctionsCaused).toContainEqual({ promptKey: 'technical_troubleshooting_prompt', reason: troubleshootingReason, requiresReturn: false })

    const applicant = await correctionsState(applicantRequest.graphql, neverAnswered)
    expect([...new Set(applicant.prompts.filter(p => p.actions.update).map(p => p.key))]).toEqual(['technical_troubleshooting_prompt'])
    await saveRefused(applicantRequest.graphql, neverAnswered, 'support_communication_prompt', { describeSupportCommunication: 'Something else entirely.' })
  })

  test('Applicant - is warned that the correction adds a question, and a harmless one is not flagged', async ({ applicantRequest }) => {
    expect(await previewImpact(applicantRequest.graphql, neverAnswered, 'technical_troubleshooting_prompt', troubleshooting(false, 'A clearer description of the same fix.'))).toBeNull()
    const impact = await previewImpact(applicantRequest.graphql, neverAnswered, 'technical_troubleshooting_prompt', troubleshooting(true))
    expect(impact?.newPrompts.map(p => p.promptKey)).toEqual(['technical_troubleshooting_help_prompt'])
    expect(impact?.confirmPrompts).toEqual([])
    expect(impact?.disqualifiedPrograms).toEqual([])
    // a dry run saves nothing
    expect((await correctionsState(applicantRequest.graphql, neverAnswered)).correctionsRequestedAt).not.toBeNull()
  })

  test('Applicant - the corrected answer reveals the follow-up, which keeps the release open', async ({ applicantRequest, reviewerRequest }) => {
    await savePrompt(applicantRequest.graphql, neverAnswered, 'technical_troubleshooting_prompt', troubleshooting(true))

    const applicant = await correctionsState(applicantRequest.graphql, neverAnswered)
    expect(applicant.phase).toEqual('SUBMITTED')
    expect(applicant.correctionsRequestedAt).not.toBeNull()
    // the corrected answer is handed back; the follow-up is what is open now
    expect([...new Set(applicant.prompts.filter(p => p.actions.update).map(p => p.key))]).toEqual(['technical_troubleshooting_help_prompt'])
    await saveRefused(applicantRequest.graphql, neverAnswered, 'technical_troubleshooting_prompt', troubleshooting(false))

    // the reviewer is told exactly what the program is waiting for
    const state = await correctionsState(reviewerRequest.graphql, neverAnswered)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([['technical_troubleshooting_help_prompt', 'UNANSWERED']])
    expect(state.correctionsOutstanding[0].programsHeld).toEqual(['Application Management & Support'])
    // the applicant's requirement is pending again, so the program cannot finish review however the reviewer answers
    const requestState = await getState(reviewerRequest.graphql, neverAnswered)
    expect(application(requestState, appmgmt).requirements.find(r => r.key === 'technical_troubleshooting_req')!.status).toEqual('PENDING')
    expect(application(requestState, appmgmt).phase).not.toEqual('READY_FOR_WORKFLOW')
  })

  test('Reviewer and applicant - both screens show the unanswered follow-up', async ({ reviewerPage, applicantPage }) => {
    await reviewerPage.goto(`/requests/${neverAnswered}/approve/${appmgmt}`)
    const notice = reviewerPage.locator('.corrections-outstanding')
    await expect(notice).toContainText('Waiting on the applicant for corrections')
    await expect(notice).toContainText('Outside Help With Troubleshooting: follow-up question not answered yet')
    await expect(notice).toContainText('The applicant last saved a correction')

    await applicantPage.goto(`/requests/${neverAnswered}/corrections`)
    await expect(applicantPage.getByText('Outside Help With Troubleshooting')).toBeVisible()
    await expect(applicantPage.getByText('Needs an answer')).toBeVisible()
  })

  test('Applicant - answering the follow-up closes the release and sends the assessment back', async ({ applicantRequest, reviewerRequest }) => {
    await savePrompt(applicantRequest.graphql, neverAnswered, 'technical_troubleshooting_help_prompt', help)
    const applicant = await correctionsState(applicantRequest.graphql, neverAnswered)
    expect(applicant.phase).toEqual('SUBMITTED')
    expect(applicant.correctionsRequestedAt).toBeNull()
    expect(applicant.prompts.some(p => p.actions.update)).toEqual(false)

    const state = await correctionsState(reviewerRequest.graphql, neverAnswered)
    expect(state.correctionsOutstanding).toEqual([])
    expect(row(state, 'assess_technical_troubleshooting_prompt').invalidated).toEqual(true)
    // the assessment the corrected answers invalidated is the reviewer's to redo: it is not reported as a correction from the applicant
    expect(row(state, 'technical_troubleshooting_prompt').correctionsCaused).toEqual([])
    expect(row(state, 'technical_troubleshooting_help_prompt').correctionsCaused).toEqual([])
    expect(state.actions.requestCorrections).toEqual(false)
  })

  test('Reviewer - an assessment invalidated by the applicant\'s correction is not shown as a correction from the applicant', async ({ reviewerPage }) => {
    await reviewerPage.goto(`/requests/${neverAnswered}/approve/${appmgmt}`)
    await expect(reviewerPage.getByText('Assess Technical Troubleshooting').first()).toBeVisible()
    await expect(reviewerPage.locator('.corrections-caused')).toHaveCount(0)
    await expect(reviewerPage.getByText('The applicant has not been told yet.')).toHaveCount(0)
  })

  test('Applicant - answers the follow-up, then changes their mind before submitting', async ({ applicant2Request }) => {
    answeredThenLeft = await createRequest(applicant2Request.graphql, 'applicant2', periodId, new Map([
      ...baseAnswers,
      ['technical_troubleshooting_prompt', new Map([['pass', troubleshooting(true)]])],
      ['technical_troubleshooting_help_prompt', new Map([['pass', help]])]
    ]))
    await savePrompt(applicant2Request.graphql, answeredThenLeft, 'technical_troubleshooting_prompt', troubleshooting(false))
    await expectAction(applicant2Request.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId: answeredThenLeft })
  })

  test('Applicant - a correction that brings the old follow-up answer back asks for confirmation', async ({ reviewerRequest, applicant2Request }) => {
    await flagAndRelease(reviewerRequest.graphql, answeredThenLeft)

    const impact = await previewImpact(applicant2Request.graphql, answeredThenLeft, 'technical_troubleshooting_prompt', troubleshooting(true))
    expect(impact?.confirmPrompts.map(p => p.promptKey)).toEqual(['technical_troubleshooting_help_prompt'])
    expect(impact?.newPrompts).toEqual([])

    await savePrompt(applicant2Request.graphql, answeredThenLeft, 'technical_troubleshooting_prompt', troubleshooting(true))
    const applicant = await correctionsState(applicant2Request.graphql, answeredThenLeft)
    expect(applicant.correctionsRequestedAt).not.toBeNull()
    for (const prompt of rows(applicant, 'technical_troubleshooting_help_prompt')) {
      expect(prompt.answered).toEqual(true)
      expect(prompt.invalidated).toEqual(true)
      expect(prompt.invalidatedReason).toContain(CONFIRM_REASON_START)
    }
    expect([...new Set(applicant.prompts.filter(p => p.actions.update).map(p => p.key))]).toEqual(['technical_troubleshooting_help_prompt'])

    const state = await correctionsState(reviewerRequest.graphql, answeredThenLeft)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([['technical_troubleshooting_help_prompt', 'NEEDS_CONFIRMATION']])
  })

  test('Applicant - confirming the old answer unchanged closes the release', async ({ applicant2Request }) => {
    await savePrompt(applicant2Request.graphql, answeredThenLeft, 'technical_troubleshooting_help_prompt', help, { overrideInvalidated: true })
    const applicant = await correctionsState(applicant2Request.graphql, answeredThenLeft)
    expect(applicant.phase).toEqual('SUBMITTED')
    expect(applicant.correctionsRequestedAt).toBeNull()
    for (const prompt of rows(applicant, 'technical_troubleshooting_help_prompt')) expect(prompt.invalidated).toEqual(false)
  })
})
