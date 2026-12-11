const subject = 'Your {{appName}} request is back under review'

// dataLossWarning carries its own punctuation and is empty unless the reclaim discarded the applicant's changes
const body = `Hello,

A reviewer has returned your {{appName}} application to review after it was sent to you for corrections on {{returnedOn}}.{{#if dataLossWarning}} {{dataLossWarning}}{{/if}}

Please log in to review your application.

<a href="{{loginLink}}">Login</a>

Thank you,
{{signature}}`

export const appRequestReclaimedTemplate = {
  subject,
  body,
  description: 'Template for when a reviewer reclaims an app request that had been returned to the applicant, putting it back into review',
  audience: ['applicant'],
  templateKey: 'app_request_reclaimed',
  variables: {
    loginLink: process.env.PUBLISHED_BASE_URL
  }
}
