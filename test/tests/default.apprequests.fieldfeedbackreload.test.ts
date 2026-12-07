import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, type Graphql } from './complex.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * A message a requirement aims at a form field has to survive a page reload on the reviewer screen's inline
 * (autosave) forms. svelte-forms only shows a field's messages once the field is "dirty", and on load an
 * autosave form dirties only the fields that hold a non-default value - `false` counts as default, so a saved
 * "No" looked untouched and its message showed while editing and vanished on refresh.
 *
 * The default demo's "seems nice" reviewer question is the subject: No disqualifies and blames `seemsNice`.
 */
const cat = 'adopt_a_cat_program'
const niceRequirement = 'applicant_seems_nice_req'
const fieldMessage = 'A mean applicant cannot adopt a cat.'

async function niceStatus (graphql: Graphql, appRequestId: number) {
  const { appRequests } = await graphql<{ appRequests: { applications: { programKey: string, requirements: { key: string, status: string }[] }[] }[] }>(`
    query ($ids: [ID!]) { appRequests(filter: { ids: $ids }) { applications { programKey requirements { key status } } } }
  `, { ids: [appRequestId] })
  return appRequests[0].applications.find(a => a.programKey === cat)!.requirements.find(r => r.key === niceRequirement)!.status
}

test.describe.serial('Reviewer screen - field feedback on an inline answer survives a reload', { tag: '@default' }, () => {
  let appRequestId = 0

  test('Set up a submitted request', async ({ suRequest, applicantRequest }) => {
    const stamp = Date.now()
    const closeDate = DateTime.now().plus({ days: 1 }).setZone('America/Chicago').set({ millisecond: 0 }).toISO()
    const { createPeriod } = await suRequest.graphql<{ createPeriod: { period: { id: number } } }>(`
      mutation ($name: String!, $code: String!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: "2025-07-01T00:00:00.000-05:00", closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: `Field feedback reload ${stamp}`, code: `FFR${stamp}`, closeDate })
    const periodId = createPeriod.period.id
    await suRequest.graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })

    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation ($periodId: ID!) { createAppRequest(login: "applicant", periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } } }
    `, { periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id

    await answerAvailable(applicantRequest.graphql, appRequestId, promptMapApplicantQualified)
    const { submitAppRequest } = await applicantRequest.graphql<{ submitAppRequest: { success: boolean, messages: { message: string }[] } }>(`
      mutation ($appRequestId: ID!) { submitAppRequest(appRequestId: $appRequestId) { success messages { message } } }
    `, { appRequestId })
    expect(submitAppRequest.success, submitAppRequest.messages.map(m => m.message).join('; ')).toEqual(true)
  })

  test('The message under a field answered No is still there after a reload', async ({ reviewerPage, reviewerRequest }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${cat}`)
    const answer = reviewerPage.locator('dd', { hasText: 'This applicant seems like a nice person.' })
    await expect(answer).toBeVisible()

    // Yes first: the demo preloads No, so only a real change to No is a save
    await answer.getByText('Yes', { exact: true }).click()
    await expect.poll(async () => await niceStatus(reviewerRequest.graphql, appRequestId)).toEqual('MET')
    await expect(answer.getByText(fieldMessage)).toHaveCount(0)

    await answer.getByText('No', { exact: true }).click()
    await expect(answer.getByText(fieldMessage)).toBeVisible()
    await expect.poll(async () => await niceStatus(reviewerRequest.graphql, appRequestId)).toEqual('DISQUALIFYING')

    await reviewerPage.reload()
    await expect(answer).toBeVisible()
    await expect(answer.getByText(fieldMessage)).toBeVisible()
    // showing feedback on load is display only - it must not have re-saved or changed anything
    expect(await niceStatus(reviewerRequest.graphql, appRequestId)).toEqual('DISQUALIFYING')

    // and it still follows the answer
    await answer.getByText('Yes', { exact: true }).click()
    await expect(answer.getByText(fieldMessage)).toHaveCount(0)
    await expect.poll(async () => await niceStatus(reviewerRequest.graphql, appRequestId)).toEqual('MET')
  })
})
