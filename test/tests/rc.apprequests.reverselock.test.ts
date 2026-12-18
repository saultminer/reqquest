import { DateTime } from 'luxon'
import { expect, loginAs, test } from './fixtures.js'
import { answerAvailable, applicationAction, expectAction, getState, requestAction, updatePromptMutation, type Graphql } from './complex.flow.js'
import { savePrompt } from './corrections.flow.js'

/**
 * A program that is review complete locks the answers it read, and a lock is per question across the whole request.
 * Application Management & Support reads every reviewer question of Operations & Infrastructure (the shared
 * recommendation-letter assessment, plus the career rating and automation assessment through promptKeysNoDisplay), so
 * while it is review complete, sending Operations & Infrastructure back to review would open nothing.
 *
 * The API refuses that reverse rather than leave the program in review with nothing to edit, where completing it again
 * would notify the applicant a second time. The reviewer can instead ask for the reverse to happen once the other
 * program is reopened; the program stays review complete until then, and the request can be cancelled.
 */
const held = 'operations_infrastructure'
const holder = 'application_management_support'
const holderTitle = 'Application Management & Support'
const optOut = { optOut: true, optInUnderstand: false, optOutUnderstand: true }
const optOutPromptKeys = ['software_dev_opt_out_prompt', 'project_management_opt_out_prompt', 'help_desk_opt_out_prompt']
const applicantAnswers = new Map<string, Map<string, any>>([
  ['pre_qual_prompt', new Map([['pass', { gpa: 3.5, availability: true, acknowledgeExpectations: true }]])],
  ['pre_qual_user_info_prompt', new Map([['pass', { correct: true }]])],
  ['future_communication_opt_in_prompt', new Map([['pass', { optIn: true }]])],
  ['help_desk_weekend_availability_prompt', new Map([['pass', { weekendAvailable: true }]])],
  ['written_automation_prompt', new Map([['pass', { hasWrittenAutomation: true, writtenAutomation: 'A nightly backup script.' }]])],
  ['investigated_future_career_prompt', new Map([['pass', { interestInCareer: 'Keeping systems running.' }]])],
  ['technical_troubleshooting_prompt', new Map([['pass', { describeTechincalTroubleshooting: 'Bisected the failing deploy until one commit remained.', hadOutsideHelp: false }]])],
  ['support_communication_prompt', new Map([['pass', { describeSupportCommunication: 'Walked a user through a password reset by phone.' }]])],
  ['maintain_sys_documentation_prompt', new Map([['pass', { maintainSysDocumentation: false }]])],
  ['incident_response_prompt', new Map([['pass', { handledIncidents: false }]])],
  ['on_call_rotation_prompt', new Map([['pass', { joinRotation: false }]])],
  // no multipart parts are sent, so preProcessData stores the upload info as-is
  ['reccomendation_letter_prompt', new Map([['pass', { reccomendationLetter: { _type: 'UploadInfo', multipartIndex: 0, name: 'letter.pdf', mime: 'application/pdf', size: 1024 } }]])]
])
const reviewerAnswers = new Map<string, Map<string, any>>([
  ['evidence_automation_prompt', new Map([['pass', { appropriateAutomation: true }]])],
  ['rate_future_career_prompt', new Map([['pass', { scoreInterestInCareer: 'Good' }]])],
  ['assess_reccomendation_letter_prompt', new Map([['pass', { score: 'Good' }]])],
  ['assess_technical_troubleshooting_prompt', new Map([['pass', { demonstrateTechincalTroubleshooting: true, complexity: 3 }]])],
  ['assess_support_communication_prompt', new Map([['pass', { clarity: 'Good' }]])],
  ['assess_maintain_sys_documentation_prompt', new Map([['pass', { clarity: true }]])],
  ['assess_incident_response_prompt', new Map([['pass', { incidentsCredible: true }]])]
])

type ReverseApplication = {
  id: string
  programKey: string
  phase: string
  reversePending: boolean
  reverseHiddenBlockers: boolean
  reverseBlockedBy: { programKey: string, title: string }[]
  actions: { reverseWorkflow: boolean }
  workflowStage: { key: string } | null
  requirements: { type: string, prompts: { key: string, actions: { update: boolean } }[] }[]
}
const reverseQuery = `
  query ($ids: [ID!]) {
    appRequests(filter: { ids: $ids }) {
      applications {
        id programKey phase reversePending reverseHiddenBlockers
        workflowStage { key }
        reverseBlockedBy { programKey title }
        actions { reverseWorkflow }
        requirements { type prompts { key actions { update } } }
      }
    }
  }
`
async function reverseState (graphql: Graphql, appRequestId: number) {
  const { appRequests } = await graphql<{ appRequests: { applications: ReverseApplication[] }[] }>(reverseQuery, { ids: [appRequestId] })
  const applications = appRequests[0].applications
  return (programKey: string) => applications.find(a => a.programKey === programKey)!
}
const setReversePending = 'mutation ($applicationId: ID!, $pending: Boolean!) { setReversePending(applicationId: $applicationId, pending: $pending) { success messages { message } } }'
type Refusal = { success: boolean, messages: { message: string }[] }
const activityQuery = 'query ($id: String!) { appRequestActivity(id: $id) { action description } }'

const timeZone = 'America/Chicago'
const openDate = '2025-07-01T00:00:00.000-05:00'
const closeDate = DateTime.now().plus({ days: 1 }).setZone(timeZone).set({ millisecond: 0 }).toISO()

test.describe.serial('A reverse that another review-complete program would leave with nothing to edit', { tag: ['@rc', '@reverselock'] }, () => {
  let appRequestId = 0
  let heldId = ''
  let holderId = ''

  test('Applicant - apply to both programs, opt out of the rest and submit', async ({ adminRequest, applicantRequest }) => {
    const { createPeriod } = await adminRequest.graphql<{ createPeriod: { period: { id: string } } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: '2025 reverse lock', code: 'REVERSE_LOCK', openDate, closeDate })
    const periodId = String(createPeriod.period.id)
    await adminRequest.graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation ($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, applicantAnswers)
    const state = await getState(applicantRequest.graphql, appRequestId)
    for (const key of optOutPromptKeys) {
      const prompt = state.applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.key === key)!
      await expectAction(applicantRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: optOut })
    }
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - with only one program review complete, the other is not blocked', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, reviewerAnswers)
    let app = await reverseState(reviewerRequest.graphql, appRequestId)
    heldId = app(held).id
    holderId = app(holder).id
    expect(app(held).phase).toEqual('READY_FOR_WORKFLOW')
    expect(app(holder).phase).toEqual('READY_FOR_WORKFLOW')

    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: heldId })
    app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(held).phase).toEqual('REVIEW_COMPLETE')
    expect(app(held).reverseBlockedBy).toEqual([])
    // nothing to wait for, so there is nothing to ask for
    const { setReversePending: refused } = await reviewerRequest.graphql<{ setReversePending: Refusal }>(setReversePending, { applicationId: heldId, pending: true })
    expect(refused.success).toEqual(false)
  })

  test('Reviewer - once the program reading its questions is review complete, the reverse is refused and names it', async ({ reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: holderId })
    const app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(holder).phase).toEqual('REVIEW_COMPLETE')
    expect(app(held).reverseBlockedBy).toEqual([{ programKey: holder, title: holderTitle }])
    expect(app(held).reverseHiddenBlockers).toEqual(false)
    // the reverse stays on offer: it is how the reviewer gets to the explanation and the request to wait
    expect(app(held).actions.reverseWorkflow).toEqual(true)
    // the holder has questions of its own that nothing else reads, so its reverse opens something
    expect(app(holder).reverseBlockedBy).toEqual([])

    const { reverseWorkflow } = await reviewerRequest.graphql<{ reverseWorkflow: Refusal }>(applicationAction('reverseWorkflow'), { applicationId: heldId })
    expect(reverseWorkflow.success).toEqual(false)
    expect(reverseWorkflow.messages.map(m => m.message).join(' ')).toContain(holderTitle)
    expect((await reverseState(reviewerRequest.graphql, appRequestId))(held).phase).toEqual('REVIEW_COMPLETE')
  })

  test('Reviewer - asking to wait keeps the program review complete, and can be cancelled', async ({ reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'setReversePending', setReversePending, { applicationId: heldId, pending: true })
    let app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(held).reversePending).toEqual(true)
    expect(app(held).phase).toEqual('REVIEW_COMPLETE')

    await expectAction(reviewerRequest.graphql, 'setReversePending', setReversePending, { applicationId: heldId, pending: false })
    app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(held).reversePending).toEqual(false)
    expect(app(held).phase).toEqual('REVIEW_COMPLETE')
  })

  test('Restricted reviewer - a blocking program they cannot open is counted but never named', async ({ adminRequest, browser }) => {
    const { roleCreate } = await adminRequest.graphql<{ roleCreate: { success: boolean, accessRole: { id: string } } }>(`
      mutation { roleCreate(role: { name: "Reverse lock single program", groups: ["testers"] }) { success accessRole { id } } }
    `)
    expect(roleCreate.success).toEqual(true)
    const roleId = roleCreate.accessRole.id
    const grants = [
      { controlGroup: 'AppRequest', controls: ['review'], allow: true },
      { controlGroup: 'PromptAnswer', controls: ['view'], allow: true },
      { controlGroup: 'ApplicationRequirement', controls: ['view'], allow: true },
      { controlGroup: 'Application', controls: ['view'], allow: true, tags: [{ category: 'program', tag: held }] }
    ]
    for (const grant of grants) {
      const { roleAddGrant } = await adminRequest.graphql<{ roleAddGrant: { success: boolean } }>(`
        mutation AddGrant($roleId: ID!, $grant: AccessRoleGrantCreate!) { roleAddGrant(roleId: $roleId, grant: $grant) { success } }
      `, { roleId, grant })
      expect(roleAddGrant.success).toEqual(true)
    }
    const context = await browser.newContext()
    try {
      const page = await context.newPage()
      // the API caches a login's roles, so this is not the 'tester' another spec gives a different single-program role
      await loginAs(page, 'tester2')
      const token = (await page.evaluate(() => sessionStorage.getItem('token')))!
      const restricted: Graphql = async (query, variables) => {
        const response = await context.request.post('http://api/graphql', { data: { query, variables }, headers: { Authorization: `Bearer ${token}` } })
        return (await response.json()).data
      }
      const app = await reverseState(restricted, appRequestId)
      expect(app(holder)).toBeUndefined()
      expect(app(held).reverseBlockedBy).toEqual([])
      expect(app(held).reverseHiddenBlockers).toEqual(true)

      const { reverseWorkflow } = await restricted<{ reverseWorkflow: Refusal }>(applicationAction('reverseWorkflow'), { applicationId: heldId })
      expect(reverseWorkflow.success).toEqual(false)
      expect(reverseWorkflow.messages.map(m => m.message).join(' ')).not.toContain(holderTitle)

      // waiting is this reviewer's only way forward, since they cannot reopen the other program themselves
      await page.goto(`/requests/${appRequestId}/approve/${held}`)
      await page.getByRole('button', { name: 'Edit program' }).click()
      const dialog = page.getByRole('dialog').filter({ hasText: 'cannot be edited yet' })
      await expect(dialog).toContainText('another program, which you do not have access to')
      await expect(dialog).not.toContainText(holderTitle)
      await dialog.getByRole('button', { name: 'Reopen when available' }).click()
      const pending = page.locator('.completion-pending')
      await expect(pending).toContainText('Edit pending.')
      await expect(pending).not.toContainText(holderTitle)
      await expect(pending.getByRole('link')).toHaveCount(0)
      await page.getByRole('button', { name: 'Cancel edit request' }).click()
      await expect(page.getByRole('button', { name: 'Edit program' })).toBeVisible()
    } finally {
      await context.close()
      await adminRequest.graphql('mutation ($roleId: ID!) { roleDelete(roleId: $roleId) { messages { message } } }', { roleId })
    }
  })

  test('Reviewer - "Edit program" explains the lock and offers to wait; the button then cancels the request', async ({ reviewerPage, reviewerRequest }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${held}`)
    await reviewerPage.getByRole('button', { name: 'Edit program' }).click()
    const dialog = reviewerPage.getByRole('dialog').filter({ hasText: 'cannot be edited yet' })
    await expect(dialog).toContainText(`These questions are also used by "${holderTitle}", which is review complete`)
    // declining leaves everything as it was
    // this program is finished from the "Complete program tasks" panel, so the choice is worded for it
    await expect(dialog).toContainText('You can keep "Operations & Infrastructure" complete, or')
    await dialog.getByRole('button', { name: 'Keep program complete' }).click()
    await expect(reviewerPage.getByRole('button', { name: 'Edit program' })).toBeVisible()
    expect((await reverseState(reviewerRequest.graphql, appRequestId))(held).reversePending).toEqual(false)

    await reviewerPage.getByRole('button', { name: 'Edit program' }).click()
    await reviewerPage.getByRole('dialog').filter({ hasText: 'cannot be edited yet' }).getByRole('button', { name: 'Reopen when available' }).click()
    // the state is words, the button is the action that undoes it
    const pending = reviewerPage.locator('.completion-pending')
    await expect(pending).toContainText(`Edit pending. This program returns to 'In review' when "${holderTitle}" is reopened.`)
    await expect(reviewerPage.getByRole('button', { name: 'Cancel edit request' })).toBeVisible()
    await expect(reviewerPage.getByRole('button', { name: 'Edit program' })).toHaveCount(0)
    // still review complete, so there is no way to notify the applicant again from here
    await expect(reviewerPage.getByRole('button', { name: 'Mark review complete' })).toHaveCount(0)
    const app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(held).reversePending).toEqual(true)
    expect(app(held).phase).toEqual('REVIEW_COMPLETE')

    await pending.getByRole('link', { name: `Open ${holderTitle}` }).click()
    await expect(reviewerPage).toHaveURL(new RegExp(`/requests/${appRequestId}/approve/${holder}$`))
  })

  test('Reviewer - reopening the other program sends the waiting one back to review with it, editable', async ({ reviewerPage, reviewerRequest }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${holder}`)
    await reviewerPage.getByRole('button', { name: 'Edit program' }).click()
    await expect(reviewerPage.getByText('"Operations & Infrastructure" also returned to \'In review\', as requested.')).toBeVisible()

    const app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(holder).phase).not.toEqual('REVIEW_COMPLETE')
    expect(app(held).phase).not.toEqual('REVIEW_COMPLETE')
    expect(app(held).reversePending).toEqual(false)
    expect(app(held).reverseBlockedBy).toEqual([])
    const reviewerPrompts = app(held).requirements.filter(r => r.type === 'APPROVAL').flatMap(r => r.prompts)
    expect(reviewerPrompts.length).toBeGreaterThan(0)
    for (const prompt of reviewerPrompts) expect(prompt.actions.update, prompt.key).toEqual(true)

    // one entry for the program that was clicked and one for the program that was waiting, and none names the program that held the lock
    const { appRequestActivity: activity } = await reviewerRequest.graphql<{ appRequestActivity: { action: string, description: string }[] }>(activityQuery, { id: String(appRequestId) })
    expect(activity.filter(a => a.action === 'Reversed')).toHaveLength(2)
    const waitingEntries = activity.filter(a => ['Requested', 'Cancelled'].includes(a.action) || (a.action === 'Reversed' && a.description.includes('as requested')))
    expect(waitingEntries.length).toBeGreaterThanOrEqual(3)
    for (const entry of waitingEntries) expect(entry.description).not.toContain(holderTitle)
  })
})

/**
 * The same hold on a program whose review is finished from a section, not the "Complete program tasks" panel. Software
 * Development still has non-blocking workflow open, and its reverse steps back onto its blocking stage, whose one
 * question Project Management reads (software_second_review_on_file_req). The wait is asked for with "Edit answers",
 * and its state is shown beside the button that replaces it.
 */
const section = 'software_development'
const sectionTitle = 'Software Development'
const sectionHolder = 'project_management'
const sectionHolderTitle = 'Project Management'
const secondEyes = 'reviewer_software_development_second_eyes_prompt'
const sectionOptOutPromptKeys = ['operations_infrastructure_opt_out_prompt', 'application_management_opt_out_prompt', 'help_desk_opt_out_prompt']
const sectionApplicantAnswers = new Map<string, Map<string, any>>([
  ['pre_qual_prompt', new Map([['pass', { gpa: 3.5, availability: true, acknowledgeExpectations: true }]])],
  ['pre_qual_user_info_prompt', new Map([['pass', { correct: true }]])],
  ['future_communication_opt_in_prompt', new Map([['pass', { optIn: true }]])],
  ['data_related_puzzle_prompt', new Map([['pass', { puzzleAnswer: 'Join the two tables on the shared key.' }]])],
  ['outside_class_example_prompt', new Map([['pass', { outsideClassExample: true, description: 'Built a scheduling app for a student club.' }]])],
  ['critical_thinking_prompt', new Map([['pass', { criticalThinkingAnswer: 'Profile first, then optimize the slowest query.' }]])],
  ['communication_prompt', new Map([['pass', { describeCommunication: 'Ran the weekly status meeting for a class project.' }]])],
  ['organization_prompt', new Map([['pass', { describeOrganization: 'Kept the project board and deadlines current.' }]])],
  ['reccomendation_letter_prompt', new Map([['pass', { reccomendationLetter: { _type: 'UploadInfo', multipartIndex: 0, name: 'letter.pdf', mime: 'application/pdf', size: 1024 } }]])]
])
const sectionReviewerAnswers = new Map<string, Map<string, any>>([
  ['assess_data_related_puzzle_prompt', new Map([['pass', { score: 'Good' }]])],
  ['assess_outside_class_example_prompt', new Map([['pass', { showCriticalThinking: true, explanation: 'Clear example.' }]])],
  ['assess_critical_thinking_prompt', new Map([['pass', { realIssue: true, feasable: true }]])],
  ['assess_reccomendation_letter_prompt', new Map([['pass', { score: 'Good' }]])],
  ['verify_reccomendation_letter_prompt', new Map([['pass', { authentic: true, addressesTechnicalSkills: true, relationship: 'Professor' }]])],
  ['assess_communication_prompt', new Map([['pass', { demonstrateCommunication: true }]])],
  ['assess_attention_detail_prompt', new Map([['pass', { demonstrateAttentionDetail: true, grammarErrors: false }]])],
  ['assess_organization_prompt', new Map([['pass', { demonstrateOrganization: true }]])]
])

test.describe.serial('A held reverse on a program whose review is finished from a section', { tag: ['@rc', '@reverselock'] }, () => {
  let appRequestId = 0

  test('Applicant - apply to both programs, opt out of the rest and submit', async ({ adminRequest, applicantRequest }) => {
    const { createPeriod } = await adminRequest.graphql<{ createPeriod: { period: { id: string } } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: '2025 reverse lock section', code: 'REVERSE_LOCK_SECTION', openDate, closeDate })
    const periodId = String(createPeriod.period.id)
    await adminRequest.graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation ($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, sectionApplicantAnswers)
    const state = await getState(applicantRequest.graphql, appRequestId)
    for (const key of sectionOptOutPromptKeys) {
      const prompt = state.applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.key === key)!
      await expectAction(applicantRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: optOut })
    }
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - both programs review complete: the one that reads the second review holds the other', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, sectionReviewerAnswers)
    let app = await reverseState(reviewerRequest.graphql, appRequestId)
    const sectionId = app(section).id
    expect(app(section).phase).toEqual('READY_FOR_WORKFLOW')
    expect(app(sectionHolder).phase).toEqual('READY_FOR_WORKFLOW')

    // the second review has to be on file before the program that reads it is completed, or that lock would keep it from being answered
    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: sectionId })
    await savePrompt(reviewerRequest.graphql, appRequestId, secondEyes, { score: 80 })
    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: sectionId })
    app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(section).phase).toEqual('REVIEW_COMPLETE')
    expect(app(section).reverseBlockedBy).toEqual([])

    await expectAction(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: app(sectionHolder).id })
    app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(sectionHolder).phase).toEqual('REVIEW_COMPLETE')
    expect(app(section).reverseBlockedBy).toEqual([{ programKey: sectionHolder, title: sectionHolderTitle }])
  })

  test('Reviewer - "Edit answers" offers to wait, and the section then shows the pending state beside "Cancel edit request"', async ({ reviewerPage, reviewerRequest }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${section}`)
    const editAnswers = reviewerPage.getByRole('button', { name: 'Edit answers' })
    await expect(editAnswers).toHaveCount(1)
    await editAnswers.click()
    const dialog = reviewerPage.getByRole('dialog').filter({ hasText: 'cannot be edited yet' })
    await expect(dialog).toContainText(`These questions are also used by "${sectionHolderTitle}", which is review complete`)
    // asked from a review section, so the choice is worded for the review, not for the panel
    await expect(dialog).toContainText(`You can keep "${sectionTitle}" review complete, or`)
    await expect(dialog.getByRole('button', { name: 'Keep program complete' })).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Keep review complete' }).click()
    await expect(editAnswers).toHaveCount(1)

    await editAnswers.click()
    await reviewerPage.getByRole('dialog').filter({ hasText: 'cannot be edited yet' }).getByRole('button', { name: 'Reopen when available' }).click()
    const pending = reviewerPage.locator('.reverse-pending')
    await expect(pending).toHaveCount(1)
    await expect(pending).toContainText(`Edit pending. This program returns to 'In review' when "${sectionHolderTitle}" is reopened.`)
    await expect(pending.getByRole('link', { name: `Open ${sectionHolderTitle}` })).toBeVisible()
    await expect(reviewerPage.getByRole('button', { name: 'Cancel edit request' })).toHaveCount(1)
    await expect(editAnswers).toHaveCount(0)
    await expect(reviewerPage.getByRole('button', { name: 'Mark review complete' })).toHaveCount(0)
    // this program is not finished from the panel, so the panel says nothing about the wait
    await expect(reviewerPage.locator('.completion-pending')).toHaveCount(0)
    let app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(section).reversePending).toEqual(true)
    expect(app(section).phase).toEqual('REVIEW_COMPLETE')

    await reviewerPage.getByRole('button', { name: 'Cancel edit request' }).click()
    await expect(editAnswers).toHaveCount(1)
    await expect(pending).toHaveCount(0)
    app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(section).reversePending).toEqual(false)
    expect(app(section).phase).toEqual('REVIEW_COMPLETE')
  })

  test('Reviewer - reopening the other program puts the waiting one back on its blocking stage, editable', async ({ reviewerPage, reviewerRequest }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${section}`)
    await reviewerPage.getByRole('button', { name: 'Edit answers' }).click()
    await reviewerPage.getByRole('dialog').filter({ hasText: 'cannot be edited yet' }).getByRole('button', { name: 'Reopen when available' }).click()
    await reviewerPage.locator('.reverse-pending').getByRole('link', { name: `Open ${sectionHolderTitle}` }).click()
    await expect(reviewerPage).toHaveURL(new RegExp(`/requests/${appRequestId}/approve/${sectionHolder}$`))
    await reviewerPage.getByRole('button', { name: 'Edit program' }).click()
    await expect(reviewerPage.getByText(`"${sectionTitle}" also returned to 'In review', as requested.`)).toBeVisible()

    const app = await reverseState(reviewerRequest.graphql, appRequestId)
    expect(app(section).phase).not.toEqual('REVIEW_COMPLETE')
    expect(app(section).workflowStage?.key).toEqual('software_development_blocking_second_eyes')
    expect(app(section).reversePending).toEqual(false)
    const score = app(section).requirements.flatMap(r => r.prompts).find(p => p.key === secondEyes)!
    expect(score.actions.update).toEqual(true)
  })
})
