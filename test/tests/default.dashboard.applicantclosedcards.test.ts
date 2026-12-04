import { DateTime } from 'luxon'
import type { Locator } from '@playwright/test'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, getState, requestAction, type Graphql } from './complex.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * Once an applicant cancels (before submitting) or withdraws (after submitting) a request, the statuses of its
 * individual programs no longer mean anything, and showing them on the applicant dashboard card beside a
 * "Cancelled"/"Withdrawn" request confused testers. The card keeps listing the programs but drops their status tags
 * and details, and reports that it is waiting on no one.
 */
// other default specs give this applicant requests in periods of their own, so pick the dashboard card by period
const periodCardSelector = '.max-w-\\[680px\\]'

async function createPeriodAndRequest (suGraphql: Graphql, applicantGraphql: Graphql, name: string, code: string) {
  const openDate = DateTime.now().setZone('America/Chicago').minus({ days: 1 }).toISO()
  const closeDate = DateTime.now().setZone('America/Chicago').plus({ days: 1 }).toISO()
  const { createPeriod } = await suGraphql<{ createPeriod: { period: { id: number } } }>(`
    mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
      createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
    }
  `, { name, code, openDate, closeDate })
  const periodId = createPeriod.period.id
  await suGraphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })

  const { createAppRequest } = await applicantGraphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
    mutation CreateAppRequest($login: String!, $periodId: ID!) {
      createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
    }
  `, { login: 'applicant', periodId })
  expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
  const appRequestId = createAppRequest.appRequest!.id
  await answerAvailable(applicantGraphql, appRequestId, promptMapApplicantQualified)
  return appRequestId
}

const programRows = (card: Locator) => card.locator('.program-status')
const programStatusTags = (card: Locator) => card.locator('.program-status .bx--tag')
const waitingOn = (card: Locator) => card.locator('.footer-section', { hasText: 'Waiting on:' })

async function expectProgramStatusesHidden (card: Locator, requestTag: string, programCount: number) {
  await expect(card.locator('.bx--tag', { hasText: requestTag })).toBeVisible()
  // the programs are still listed, just without any status output
  await expect(programRows(card)).toHaveCount(programCount)
  await expect(programStatusTags(card)).toHaveCount(0)
  await expect(card.locator('.program-status .status-reason')).toHaveCount(0)
  await expect(card.locator('.program-status svg')).toHaveCount(0)
  await expect(waitingOn(card)).toContainText('No one')
}

test.describe.serial('Applicant dashboard card hides program statuses once the request is cancelled or withdrawn', { tag: '@default' }, () => {
  const stamp = Date.now()
  const cancelPeriodName = `Cancelled Card Period ${stamp}`
  const withdrawPeriodName = `Withdrawn Card Period ${stamp}`

  let cancelRequestId = 0
  let withdrawRequestId = 0
  let cancelProgramCount = 0
  let withdrawProgramCount = 0

  test('Applicant - an open request shows a status for each program', async ({ suRequest, applicantRequest, applicantPage }) => {
    cancelRequestId = await createPeriodAndRequest(suRequest.graphql, applicantRequest.graphql, cancelPeriodName, `CANC${stamp}`)
    withdrawRequestId = await createPeriodAndRequest(suRequest.graphql, applicantRequest.graphql, withdrawPeriodName, `WDRN${stamp}`)
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId: withdrawRequestId })

    await applicantPage.goto('/dashboards/applicant')
    for (const periodName of [cancelPeriodName, withdrawPeriodName]) {
      const card = applicantPage.locator(periodCardSelector, { hasText: periodName })
      await expect(card).toBeVisible()
      await expect(programRows(card).first()).toBeVisible()
      const count = await programRows(card).count()
      // without this the "hidden" assertions below would pass on a card that never showed statuses
      await expect(programStatusTags(card)).toHaveCount(count)
      await expect(waitingOn(card)).not.toContainText('No one')
      if (periodName === cancelPeriodName) cancelProgramCount = count
      else withdrawProgramCount = count
    }
  })

  test('Applicant - cancelling before submission hides the program statuses', async ({ applicantRequest, applicantPage }) => {
    await expectAction(applicantRequest.graphql, 'cancelAppRequest', requestAction('cancelAppRequest'), { appRequestId: cancelRequestId })
    expect((await getState(applicantRequest.graphql, cancelRequestId)).status).toEqual('CANCELLED')

    await applicantPage.goto('/dashboards/applicant')
    const card = applicantPage.locator(periodCardSelector, { hasText: cancelPeriodName })
    await expectProgramStatusesHidden(card, 'Cancelled', cancelProgramCount)
  })

  test('Applicant - withdrawing after submission hides the program statuses', async ({ applicantRequest, applicantPage }) => {
    await expectAction(applicantRequest.graphql, 'cancelAppRequest', requestAction('cancelAppRequest'), { appRequestId: withdrawRequestId })
    expect((await getState(applicantRequest.graphql, withdrawRequestId)).status).toEqual('WITHDRAWN')

    await applicantPage.goto('/dashboards/applicant')
    const card = applicantPage.locator(periodCardSelector, { hasText: withdrawPeriodName })
    await expectProgramStatusesHidden(card, 'Withdrawn', withdrawProgramCount)
  })
})
