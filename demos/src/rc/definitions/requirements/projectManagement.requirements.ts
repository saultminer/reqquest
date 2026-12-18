import { RequirementDefinition, RequirementStatus, RequirementType } from '@reqquest/api'
import { AssessAttentionDetailData, AssessCommunicationData, AssessOrganizationData, CommunicationData, OrganizationData, OptOutData, RateFutureCareerPromptData, ReviewSoftwarSecondEyesPromptData } from '../models'

export const project_management_opt_out_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'project_management_opt_out_req',
  title: 'Opt Out',
  navTitle: 'Opt Out',
  description: 'Opt Out',
  promptKeys: ['project_management_opt_out_prompt'],
  resolve: (data, config) => {
    const promptData = data['project_management_opt_out_prompt'] as OptOutData
    if (promptData?.optOut) return { status: RequirementStatus.DISQUALIFYING }
    return { status: RequirementStatus.NOT_APPLICABLE }
  }
}

export const communication_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'communication_req',
  title: 'Communication',
  navTitle: 'Communication',
  description: 'Communication',
  promptKeys: ['communication_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['communication_prompt'] as CommunicationData
    if (writtenAutomationData?.describeCommunication == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const assess_communicationn_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_communicationn_req',
  title: 'Assess Communication',
  navTitle: 'Assess Communication',
  description: 'Assess Communication ',
  promptKeys: ['assess_communication_prompt'],
  resolve: (data, config) => {
    const niceData = data['assess_communication_prompt'] as AssessCommunicationData
    if (niceData?.demonstrateCommunication == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

// export const attention_detail_req: RequirementDefinition = {
//   type: RequirementType.QUALIFICATION,
//   key: 'attention_detail_req',
//   title: 'Attention to deatil',
//   navTitle: 'Attention to deatil',
//   description: 'Attention to deatil',
//   promptKeys: ['attention_detail_prompt'],
//   resolve: (data, config) => {
//     const writtenAutomationData = data['attention_detail_prompt'] as AttentionDetailData
//     return { status: RequirementStatus.MET }
//   }
// }

export const assess_attention_detail_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_attention_detail_req',
  title: 'Assess Attention to deatil',
  navTitle: 'Assess Attention to deatil',
  description: 'Assess Attention to deatil',
  promptKeys: ['assess_attention_detail_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['assess_attention_detail_prompt'] as AssessAttentionDetailData
    if (writtenAutomationData?.demonstrateAttentionDetail == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const organization_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'organization_req',
  title: 'Organization',
  navTitle: 'Organization',
  description: 'Organization',
  promptKeys: ['organization_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['organization_prompt'] as OrganizationData
    if (writtenAutomationData?.describeOrganization == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const assess_organization_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_organization_req',
  title: 'Assess Organization',
  navTitle: 'Assess Organization',
  description: 'Assess Organization',
  promptKeys: ['assess_organization_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['assess_organization_prompt'] as AssessOrganizationData
    if (writtenAutomationData?.demonstrateOrganization == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

/**
 * Cross-program dependency lab, second half: this program asks the same reviewer question Operations & Infrastructure
 * does, so a request can have two programs showing `rate_future_career_prompt`. Application Management & Support's
 * operations_career_rating_req waits on that question without showing it, and its "Complete program tasks" panel has
 * to send the reviewer to a program still in play - with Operations & Infrastructure ineligible, that is this one.
 * Off unless a period turns it on, so it does not add a question to requests in the seeded periods.
 */
export const project_career_rating_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'project_career_rating_req',
  title: 'Rate career interest',
  navTitle: 'Rate career interest',
  description: 'Rate the applicant\'s career response for Project Management',
  promptKeys: ['rate_future_career_prompt'],
  configuration: {
    default: { rateCareerInterest: false }
  },
  resolve: (data, config) => {
    if (!config?.rateCareerInterest) return { status: RequirementStatus.NOT_APPLICABLE }
    const rating = data['rate_future_career_prompt'] as RateFutureCareerPromptData | undefined
    if (rating?.scoreInterestInCareer == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

/**
 * Reverse-lock lab for a program whose review is finished from a section rather than the "Complete program tasks"
 * panel. Software Development still has non-blocking workflow open, and from review complete its "Edit answers" steps
 * back onto its one blocking stage, whose only question is the second reviewer score. This program reads that score,
 * so while it is review complete the score is locked and Software Development's reverse would open nothing - the API
 * refuses it and the reviewer can ask for it to happen once this program is reopened. Nothing is shown or asked here
 * and it never holds this program back. Because the lock is real, complete Software Development's second review
 * before completing this program.
 */
export const software_second_review_on_file_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'software_second_review_on_file_req',
  title: 'Software Development second review on file',
  navTitle: 'Software second review',
  description: 'Notes whether a second reviewer has scored the applicant for Software Development',
  promptKeysNoDisplay: [{ key: 'reviewer_software_development_second_eyes_prompt', gate: false }],
  resolve: (data, config) => {
    const secondEyes = data['reviewer_software_development_second_eyes_prompt'] as ReviewSoftwarSecondEyesPromptData | undefined
    if (secondEyes?.score == null) return { status: RequirementStatus.NOT_APPLICABLE }
    return { status: RequirementStatus.MET }
  }
}
