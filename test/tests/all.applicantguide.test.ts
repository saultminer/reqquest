import { expect, test } from './fixtures.js'

test.describe('Applicant guide', { tag: '@all' }, () => {
  test('Anyone - guide is served without login and carries the period section', async ({ playwright }) => {
    const anonymous = await playwright.request.newContext()
    const resp = await anonymous.get('http://api/help/applicant-guide.md')
    expect(resp.status()).toEqual(200)
    expect(resp.headers()['content-type']).toContain('text/markdown')
    const guide = await resp.text()
    // the period section is read from the database and sits between the fixed introduction and the definitions
    const periods = guide.indexOf('## Application periods')
    expect(periods).toBeGreaterThan(guide.indexOf('## How applying works'))
    expect(guide.indexOf('## Programs')).toBeGreaterThan(periods)
    expect(guide).not.toContain('could not be loaded')
    await anonymous.dispose()
  })

  test('Applicant - profile menu offers a prompt that points an AI assistant at the guide', async ({ applicantPage, applicantRequest }) => {
    const { access } = await applicantRequest.graphql<{ access: { applicantGuide: boolean } }>('query { access { applicantGuide } }')
    expect(access.applicantGuide).toEqual(true)
    await applicantPage.goto('/dashboards/applicant')
    await applicantPage.getByRole('button', { name: 'Open User Menu' }).click()
    // the entry's text is configurable per project, so match loosely
    await applicantPage.getByText(/AI assistant/).first().click()
    const prompt = applicantPage.getByRole('textbox', { name: 'Text to give your AI assistant' })
    await expect(prompt).toBeVisible()
    await expect(prompt).toHaveValue(/http:\/\/api\/help\/applicant-guide\.md/)
    await expect(applicantPage.getByRole('button', { name: 'Copy prompt' })).toBeVisible()
  })

  test('Reviewer - profile menu has no AI assistant entry', async ({ reviewerPage, reviewerRequest }) => {
    const { access } = await reviewerRequest.graphql<{ access: { viewApplicantDashboard: boolean } }>('query { access { viewApplicantDashboard } }')
    test.skip(access.viewApplicantDashboard, 'this demo lets reviewers apply, so they get the entry too')
    await reviewerPage.goto('/')
    await reviewerPage.getByRole('button', { name: 'Open User Menu' }).click()
    await expect(reviewerPage.getByRole('button', { name: 'Logout' }).or(reviewerPage.getByText('Logout'))).toBeVisible()
    await expect(reviewerPage.getByText(/AI assistant/)).toHaveCount(0)
  })
})

test.describe('Applicant guide program names', { tag: '@default' }, () => {
  test('Anyone - a program\'s short title is listed as another name for it', async ({ playwright }) => {
    const anonymous = await playwright.request.newContext()
    const guide = await (await anonymous.get('http://api/help/applicant-guide.md')).text()
    // "Adopt a Cat" is defined with shortTitle "Cat"; it shows in the Programs section and in each period
    expect(guide).toContain('### Adopt a Cat\n\nAlso shown as: "Cat"')
    expect(guide).toMatch(/\*\*Adopt a Cat\*\* \(`adopt_a_cat_program`\), also shown as "Cat"/)
    await anonymous.dispose()
  })
})
