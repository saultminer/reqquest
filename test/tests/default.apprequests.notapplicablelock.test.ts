import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, expectRefused, getState, requestAction, requirement, updatePromptMutation } from './complex.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * A reviewer requirement that resolves NOT_APPLICABLE collects nothing further: the prompts evaluation never reached
 * are read-only, in the API's `actions.update` and so on the reviewer screen. A prompt reached before the requirement
 * resolved stays editable, so the answer that made it not applicable can still be changed - and changing it re-opens
 * the rest.
 *
 * The default demo's `other_cats_reviewer_req` (APPROVAL) lists `other_cats_prompt` then `vaccine_review_prompt` and
 * is NOT_APPLICABLE when the applicant has no other cats, which leaves the vaccine review unreached.
 */
test.describe.serial('Prompts under a not-applicable reviewer requirement are read-only', { tag: '@default' }, () => {
  const timeZone = 'America/Chicago'
  const stamp = Date.now()
  const openDate = DateTime.now().setZone(timeZone).minus({ days: 1 }).toISO()
  const closeDate = DateTime.now().setZone(timeZone).plus({ days: 1 }).toISO()
  const programKey = 'adopt_a_cat_program'
  const reviewerRequirement = 'other_cats_reviewer_req'
  /** Either way the reviewer screen offers an edit: the pencil/dialog button, or the prompt's form rendered inline. */
  const editControls = (promptId: number) => `#edit-btn-${promptId}, dd[role="group"][aria-labelledby="dt-title-${promptId}"]`

  let periodId = 0
  let appRequestId = 0

  test('Admin - create and review period', async ({ adminRequest }) => {
    const { createPeriod } = await adminRequest.graphql<{ createPeriod: { period: { id: number }, messages: { message: string }[] } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } messages { message } }
      }
    `, { name: `Not Applicable Lock Period ${stamp}`, code: `NAL${stamp}`, openDate, closeDate })
    periodId = createPeriod.period.id
    expect(periodId).toBeTruthy()
    const { markPeriodReviewed } = await adminRequest.graphql<{ markPeriodReviewed: { period: { reviewed: boolean } } }>(`
      mutation MarkPeriodReviewed($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id reviewed } messages { message } } }
    `, { periodId })
    expect(markPeriodReviewed.period.reviewed).toEqual(true)
  })

  test('Applicant - answer with no other cats and submit', async ({ applicantRequest }) => {
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation CreateAppRequest($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, promptMapApplicantQualified)
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - the unreached prompt is locked, in the API and on screen, while the reached one is not', async ({ reviewerPage, reviewerRequest }) => {
    const state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('SUBMITTED')
    const req = requirement(state, programKey, reviewerRequirement)
    expect(req.status).toEqual('NOT_APPLICABLE')
    const otherCats = req.prompts.find(p => p.key === 'other_cats_prompt')!
    const vaccineReview = req.prompts.find(p => p.key === 'vaccine_review_prompt')!
    expect(vaccineReview.visibility).toEqual('UNREACHABLE')
    expect(vaccineReview.actions.update, 'vaccine_review_prompt').toEqual(false)
    expect(otherCats.visibility).not.toEqual('UNREACHABLE')
    expect(otherCats.actions.update, 'other_cats_prompt').toEqual(true)

    // the mutation is guarded by the same check
    await expectRefused(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: vaccineReview.id, data: {} })

    await reviewerPage.goto(`/requests/${appRequestId}/approve/${programKey}`)
    const title = reviewerPage.locator(`#dt-title-${vaccineReview.id}`)
    await expect(title).toBeVisible()
    await expect(reviewerPage.locator(editControls(vaccineReview.id))).toHaveCount(0)
    await expect(reviewerPage.locator('dt.disabled', { has: title })).toHaveCount(1)
    // one locked question does not gray out a panel whose other questions are still open
    const reviewerPanel = reviewerPage.locator('.panel').filter({ has: reviewerPage.locator('.panel-header', { hasText: 'Reviewer Questions' }) })
    await expect(reviewerPanel.locator('.prompts.section-disabled')).toHaveCount(0)
  })

  test('Reviewer - changing the answer that made it not applicable re-opens the unreached prompt', async ({ reviewerPage, reviewerRequest }) => {
    const before = await getState(reviewerRequest.graphql, appRequestId)
    const otherCats = requirement(before, programKey, reviewerRequirement).prompts.find(p => p.key === 'other_cats_prompt')!
    const response = await reviewerRequest.graphql<{ updatePrompt?: { success: boolean, messages: { message: string }[] }, errors?: { message: string }[] }>(updatePromptMutation, { promptId: otherCats.id, data: { hasOtherCats: true } })
    expect(response.errors, JSON.stringify(response.errors)).toBeUndefined()
    expect(response.updatePrompt!.success, response.updatePrompt!.messages.map(m => m.message).join('; ')).toEqual(true)

    const state = await getState(reviewerRequest.graphql, appRequestId)
    const req = requirement(state, programKey, reviewerRequirement)
    expect(req.status).toEqual('PENDING')
    const vaccineReview = req.prompts.find(p => p.key === 'vaccine_review_prompt')!
    expect(vaccineReview.actions.update, 'vaccine_review_prompt').toEqual(true)

    await reviewerPage.goto(`/requests/${appRequestId}/approve/${programKey}`)
    await expect(reviewerPage.locator(editControls(vaccineReview.id))).toHaveCount(1)
  })
})
