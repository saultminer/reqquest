import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'

/**
 * The Program column on the reviewer dashboard names each program in a maroon tag, up to three of them, with no
 * status. The complex demo has exactly three programs (Adopt a Dog, Adopt a Cat, Foster a Pet), so a fresh request
 * shows all three inline and nothing collapses; each program's status is in the expanded row. The collapsed case,
 * four programs or more, is covered with the rc demo in rc.dashboard.programrollup.test.ts.
 */
test.describe.serial('Reviewer dashboard program rollup', { tag: '@complex' }, () => {
  const timeZone = 'America/Chicago'
  const stamp = Date.now()
  const periodName = `Reviewer Dashboard Rollup Period ${stamp}`
  const periodCode = `RDR${stamp}`
  const openDate = DateTime.now().setZone(timeZone).minus({ days: 1 }).toISO()
  const closeDate = DateTime.now().setZone(timeZone).plus({ days: 1 }).toISO()

  let periodId = ''
  let appRequestId = ''
  let programTitles: string[] = []
  let programShortTitles: string[] = []

  test('Admin - create and review period', async ({ adminRequest }) => {
    const create = `
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) {
          period { id }
          messages { message }
        }
      }
    `
    const { createPeriod } = await adminRequest.graphql<{ createPeriod: { period: { id: string } } }>(create, { name: periodName, code: periodCode, openDate, closeDate })
    periodId = createPeriod.period.id
    expect(periodId).toBeTruthy()
    const review = `
      mutation MarkPeriodReviewed($periodId: ID!) {
        markPeriodReviewed(periodId: $periodId) { period { id reviewed } messages { message } }
      }
    `
    const { markPeriodReviewed } = await adminRequest.graphql<{ markPeriodReviewed: { period: { reviewed: boolean } } }>(review, { periodId })
    expect(markPeriodReviewed.period.reviewed).toEqual(true)
  })

  test('Applicant - create an unsubmitted app request with three programs', async ({ applicantRequest }) => {
    const create = `
      mutation CreateAppRequest($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) {
          appRequest { id applications { title shortTitle status } }
          messages { message }
        }
      }
    `
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: string, applications: { title: string, shortTitle: string | null, status: string }[] } | null, messages: { message: string }[] } }>(create, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    programTitles = createAppRequest.appRequest!.applications.map(a => a.title)
    programShortTitles = createAppRequest.appRequest!.applications.map(a => a.shortTitle ?? a.title)
    expect(programTitles).toHaveLength(3)
    expect(createAppRequest.appRequest!.applications.every(a => a.status === 'PENDING')).toEqual(true)
  })

  test('Reviewer - three programs show inline as maroon tags, with statuses only in the expanded row', async ({ reviewerPage }) => {
    // wide enough that the list hides none of its columns: complex adds index columns to the dashboard
    await reviewerPage.setViewportSize({ width: 2200, height: 900 })
    await reviewerPage.goto(`/dashboards/reviewer?f.status.0=STARTED&f.periodIds.0=${periodId}`)
    const requestTag = reviewerPage.locator('[role="listitem"].bx--tag', { hasText: new RegExp(`^\\s*${appRequestId}\\s*$`) })
    const row = reviewerPage.locator('.column-list-row').filter({ has: requestTag })
    await expect(row).toBeVisible()

    const programCell = row.locator('.column-list-col.program')
    const programTags = programCell.locator('[role="listitem"].bx--tag.bg-tagmaroon-80')
    await expect(programTags).toHaveCount(3)
    expect((await programTags.allInnerTexts()).map(t => t.trim()).sort()).toEqual([...programShortTitles].sort())
    // three is the most shown inline, so there is no rollup tag, and the column carries no status
    await expect(programCell.locator('.bx--tag', { hasText: /programs$/ })).toHaveCount(0)
    await expect(programCell.locator('.program-rollup__trigger')).toHaveCount(0)
    await expect(programCell.locator('.bx--tag', { hasText: 'Pending' })).toHaveCount(0)

    // the expanded row lists each program's full title with its status
    await row.getByRole('button', { name: 'Expand Row' }).click()
    const detail = row.locator('.column-list-expandable')
    for (const title of programTitles) await expect(detail).toContainText(title)
    await expect(detail.locator('[role="listitem"].bx--tag', { hasText: 'Pending' })).toHaveCount(programTitles.length)
  })
})
