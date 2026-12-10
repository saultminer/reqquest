const subject = 'Corrections Requested for Your {{appName}} Request'

const body = `Hello,

Your {{appName}} request is still being reviewed, and the reviewer needs you to correct or complete the following before review can finish:

{{#each corrections}}
- {{this.title}}: {{this.reason}}
{{/each}}

Only these items can be changed. The rest of your request stays as you submitted it, and you do not need to submit it again. Changing an answer may bring up a follow-up question for you to answer.

<a href="{{loginLink}}">Login</a>

Thank you,
{{signature}}`

export const appRequestCorrectionsTemplate = {
  subject,
  body,
  description: 'Template for when a reviewer requests specific corrections while the app request stays in review',
  audience: ['applicant'],
  templateKey: 'app_request_corrections',
  variables: {
    loginLink: process.env.PUBLISHED_BASE_URL
  }
}
