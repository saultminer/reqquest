import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, expectRefused, requestAction, seededPeriodId, type Graphql } from './complex.flow.js'
import { activityLog, correctionsState, rows, savePrompt } from './corrections.flow.js'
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

const fakeSmtpEmails = 'http://fakesmtp:1080/api/emails'
const reclaimedSubject = 'Your Reqquest request is back under review'
const dataLossWarning = 'The changes you made after that date were incomplete, so they could not be kept.'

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
    reclaimFromApplicant(appRequestId: $appRequestId, discardChanges: $discardChanges) { success reclaimOutcome applicantNotified messages { message arg } }
  }
`
async function reclaim (graphql: Graphql, appRequestId: number, discardChanges?: boolean) {
  const response = await graphql<any>(reclaimMutation, { appRequestId, discardChanges })
  expect(response.errors, `reclaimFromApplicant: ${JSON.stringify(response.errors)}`).toBeUndefined()
  return response.reclaimFromApplicant as { success: boolean, reclaimOutcome: string | null, applicantNotified: boolean | null, messages: { message: string, arg: string | null }[] }
}

async function listedAsReturned (graphql: Graphql, appRequestId: number) {
  const response = await graphql<{ appRequests?: { id: string }[], countAppRequests?: number, errors?: { message: string }[] }>(`
    query { appRequests(filter: { returnedToApplicant: true, closed: false }) { id } countAppRequests(filter: { returnedToApplicant: true, closed: false }) }
  `)
  if (!response.appRequests) throw new Error(`returned query failed: ${JSON.stringify(response.errors)}`)
  expect(response.countAppRequests).toEqual(response.appRequests.length)
  return response.appRequests.some(r => String(r.id) === String(appRequestId))
}

/** every reclaim on the request's activity log, oldest first */
async function reclaimsLogged (graphql: Graphql, appRequestId: number) {
  return await activityLog(graphql, appRequestId, ['Reclaimed'])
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
    // with the applicant, but never returned to them
    expect(await listedAsReturned(reviewerRequest.graphql, appRequestId)).toEqual(false)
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
    expect(await listedAsReturned(reviewerRequest.graphql, appRequestId)).toEqual(true)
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
    expect(response.applicantNotified).toEqual(true)

    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.returnedToApplicantAt).toBeNull()
    expect(state.data[catReview]).toEqual({ ...catReviewAcceptable, currentCatAcceptable: false })
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(true)
    // the snapshot is gone with the reclaim
    await expectNotReclaimable(reviewerRequest.graphql, appRequestId)
    expect(await listedAsReturned(reviewerRequest.graphql, appRequestId)).toEqual(false)

    const logged = await reclaimsLogged(reviewerRequest.graphql, appRequestId)
    expect(logged).toHaveLength(1)
    expect(logged[0].description).toMatch(/^Request from applicant, unchanged since it was returned \d{4}-\d{2}-\d{2}$/)
    expect(logged[0].user.login).toEqual('reviewer')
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
    expect(unconfirmed.applicantNotified).toBeNull()
    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('STARTED')
    expect(state.data[dogOwner].details).toEqual('Owned a beagle')
    expect(state.actions.reclaimFromApplicant).toEqual(true)
    // a refused reclaim did nothing, so it is not on the activity log
    expect(await reclaimsLogged(reviewerRequest.graphql, appRequestId)).toHaveLength(1)

    const confirmed = await reclaim(reviewerRequest.graphql, appRequestId, true)
    expect(confirmed.success, JSON.stringify(confirmed.messages)).toEqual(true)
    expect(confirmed.reclaimOutcome).toEqual('REVERT_DISCARD')
    expect(confirmed.applicantNotified).toEqual(true)
    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.data[dogOwner]).toEqual(dogOwnerAnswer)
    expect(state.data[catReview]).toEqual({ ...catReviewAcceptable, currentCatAcceptable: false })
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(true)

    const logged = await reclaimsLogged(reviewerRequest.graphql, appRequestId)
    expect(logged).toHaveLength(2)
    expect(logged[1].description).toMatch(/^Request from applicant, reverted to the version returned \d{4}-\d{2}-\d{2}: applicant's changes discarded$/)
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
    expect(response.applicantNotified).toEqual(true)
    state = (await reclaimState(reviewerRequest.graphql, appRequestId))!
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.data[dogOwner].details).toEqual('Owned a beagle')
    expect(state.data[catOwner].count).toEqual(1)
    // reviewed again as a resubmission is
    for (const app of state.applications) expect(app.workflowStage, app.programKey).toBeNull()
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), catOwner)) expect(prompt.invalidated).toEqual(false)

    const logged = await reclaimsLogged(reviewerRequest.graphql, appRequestId)
    expect(logged).toHaveLength(3)
    expect(logged[2].description).toEqual('Request from applicant, with the applicant\'s current answers')
  })

  test('Activity log - each reclaim follows the return it undid, and the applicant cannot read it', async ({ request, reviewerRequest }) => {
    const moves = (await activityLog(reviewerRequest.graphql, appRequestId, ['Returned', 'Reclaimed', 'Submitted'])).map(a => a.action)
    expect(moves).toEqual(['Submitted', 'Returned', 'Reclaimed', 'Returned', 'Reclaimed', 'Returned', 'Reclaimed'])
    for (const entry of await reclaimsLogged(reviewerRequest.graphql, appRequestId)) expect(entry.user.login).toEqual('reviewer')
    expect(await activityLog(request.graphql, appRequestId)).toEqual([])
  })

  test('Reviewer dashboard - a returned request is listed under "Returned to applicant" with its real status', async ({ reviewerPage, reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    expect(await listedAsReturned(reviewerRequest.graphql, appRequestId)).toEqual(true)

    // wide enough that the list hides none of its columns: complex adds index columns to the dashboard
    await reviewerPage.setViewportSize({ width: 2200, height: 900 })
    await reviewerPage.goto('/dashboards/reviewer')
    const pendingTab = reviewerPage.getByRole('radio', { name: /^Review Pending \(\d+\)$/ })
    await expect(pendingTab).toBeVisible()
    await expect(reviewerPage.locator('.column-list-col.dateReturned')).toHaveCount(0)

    const returnedTab = reviewerPage.getByRole('radio', { name: /^Returned to Applicant \([1-9]\d*\)$/ })
    await returnedTab.click()
    await expect(reviewerPage).toHaveURL(/returnedToApplicant/)
    await expect(returnedTab).toBeChecked()
    await expect(reviewerPage.getByRole('heading', { name: 'Returned to applicant' })).toBeVisible()
    const row = reviewerPage.locator('.column-list-row').filter({ hasText: 'applicant9' })
    await expect(row).toHaveCount(1)
    // the tab is a view, not a status: the row still carries the request's own pre-submit status
    await expect(row.locator('.column-list-col.status')).toContainText(/Ready to submit|In progress/)
    await expect(row.locator('.column-list-col.dateReturned div')).toHaveCount(2)
    // choosing the tab is not a filter, so the other tabs keep plain counts rather than "y of x"
    await expect(pendingTab).toBeVisible()
  })

  test('Once the applicant resubmits, there is nothing left to reclaim', async ({ request, reviewerRequest }) => {
    expect((await reclaimState(reviewerRequest.graphql, appRequestId))!.actions.reclaimFromApplicant).toEqual(true)
    await expectAction(request.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
    await expectNotReclaimable(reviewerRequest.graphql, appRequestId)
    expect(await listedAsReturned(reviewerRequest.graphql, appRequestId)).toEqual(false)
  })

  test('Applicant - receives one email per reclaim, and only the discarding one warns of lost changes', async ({ suRequest }) => {
    test.setTimeout(300_000)
    // no other spec reclaims, so every message with this subject is from the three reclaims above
    const findEmails = async () => {
      const resp = await suRequest.request.get(fakeSmtpEmails)
      if (!resp.ok()) return []
      return (await resp.json() as { subject: string, text: string }[]).filter(e => e.subject === reclaimedSubject)
    }
    await expect.poll(async () => (await findEmails()).length, { message: 'waiting for the outbox scheduler to deliver the reclaim emails', timeout: 200_000, intervals: [3000] }).toEqual(3)
    const emails = await findEmails()
    for (const email of emails) {
      expect(email.text).toContain('A reviewer has returned your Reqquest application to review after it was sent to you for corrections on')
      expect(email.text).not.toContain('{{')
    }
    expect(emails.filter(e => e.text.includes(dataLossWarning))).toHaveLength(1)
  })
})
