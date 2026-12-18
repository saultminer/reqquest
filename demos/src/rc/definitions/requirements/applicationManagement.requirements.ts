import { RequirementDefinition, RequirementStatus, RequirementType } from '@reqquest/api'
import { AssessIncidentResponseData, IncidentResponseData, IncidentToolsData, OnCallRotationData, AssessMaintainSysDocumentationData, AssessSupportCommunicationData, AssessTechincalTroubleshootingData, MaintainSysDocumentationData, OptOutData, SupportCommunicationData, TechincalTroubleshootingData, RateFutureCareerPromptData, EvidenceAutomationPromptData } from '../models'

export const application_management_opt_out_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'application_management_opt_out_req',
  title: 'Opt Out',
  navTitle: 'Opt Out',
  description: 'Opt Out',
  promptKeys: ['application_management_opt_out_prompt'],
  resolve: (data, config) => {
    const promptData = data['application_management_opt_out_prompt'] as OptOutData
    if (promptData?.optOut) return { status: RequirementStatus.DISQUALIFYING }
    return { status: RequirementStatus.NOT_APPLICABLE }
  }
}

export const technical_troubleshooting_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'technical_troubleshooting_req',
  title: 'Technical Troubleshooting',
  navTitle: 'Technical Troubleshooting',
  description: 'Technical Troubleshooting',
  promptKeys: ['technical_troubleshooting_prompt', 'technical_troubleshooting_help_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['technical_troubleshooting_prompt'] as TechincalTroubleshootingData
    if (writtenAutomationData?.describeTechincalTroubleshooting == null) return { status: RequirementStatus.PENDING }
    // the follow-up prompt is only reached when the applicant had help; otherwise the requirement settles here and it is never shown
    if (!writtenAutomationData.hadOutsideHelp) return { status: RequirementStatus.MET }
    const helpData = data['technical_troubleshooting_help_prompt'] as { describeHelp?: string } | undefined
    if (helpData?.describeHelp == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const assess_technical_troubleshooting_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_technical_troubleshootingn_req',
  title: 'Assess Technical Troubleshooting',
  navTitle: 'Assess Technical Troubleshooting',
  description: 'Assess Technical Troubleshooting ',
  promptKeys: ['assess_technical_troubleshooting_prompt'],
  resolve: (data, config) => {
    const niceData = data['assess_technical_troubleshooting_prompt'] as AssessTechincalTroubleshootingData
    if (niceData?.complexity == null) return { status: RequirementStatus.PENDING }
    if (niceData?.demonstrateTechincalTroubleshooting == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const support_communication_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'support_communication_req',
  title: 'Communication',
  navTitle: 'Communication',
  description: 'Communication',
  promptKeys: ['support_communication_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['support_communication_prompt'] as SupportCommunicationData
    if (writtenAutomationData?.describeSupportCommunication == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const assess_support_communication_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_support_communicationn_req',
  title: 'Assess Communication',
  navTitle: 'Assess Communication',
  description: 'Assess Communication ',
  promptKeys: ['assess_support_communication_prompt'],
  resolve: (data, config) => {
    const niceData = data['assess_support_communication_prompt'] as AssessSupportCommunicationData
    if (niceData?.clarity == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const maintain_sys_documentation_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'maintain_sys_documentation_req',
  title: 'Communication',
  navTitle: 'Communication',
  description: 'Communication',
  promptKeys: ['maintain_sys_documentation_prompt'],
  resolve: (data, config) => {
    const writtenAutomationData = data['maintain_sys_documentation_prompt'] as MaintainSysDocumentationData
    if (writtenAutomationData?.maintainSysDocumentation == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const assess_maintain_sys_documentation_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_maintain_sys_documentation_req',
  title: 'Assess Communication',
  navTitle: 'Assess Communication',
  description: 'Assess Communication ',
  promptKeys: ['assess_maintain_sys_documentation_prompt'],
  resolve: (data, config) => {
    const niceData = data['assess_maintain_sys_documentation_prompt'] as AssessMaintainSysDocumentationData
    if (niceData?.clarity == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

// incident response corrections lab - see the comment on incident_response_prompt
export const incident_response_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'incident_response_req',
  title: 'Incident Response',
  navTitle: 'Incident Response',
  description: 'Incident Response',
  promptKeys: ['incident_response_prompt', 'incident_tools_prompt'],
  resolve: (data, config) => {
    const response = data['incident_response_prompt'] as IncidentResponseData | undefined
    if (response?.handledIncidents == null) return { status: RequirementStatus.PENDING }
    // no incidents: settled here, so the tools question is never reached
    if (!response.handledIncidents) return { status: RequirementStatus.MET }
    const tools = data['incident_tools_prompt'] as IncidentToolsData | undefined
    if (!tools?.tools) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const on_call_rotation_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'on_call_rotation_req',
  title: 'On-Call Rotation',
  navTitle: 'On-Call Rotation',
  description: 'On-Call Rotation',
  promptKeys: ['on_call_rotation_prompt'],
  // reads the tools answer without showing it, and without waiting on it: this second reader is what makes that answer
  // too broad to correct while the request stays in review
  promptKeysNoDisplay: [{ key: 'incident_tools_prompt', gate: false }],
  resolve: (data, config) => {
    const rotation = data['on_call_rotation_prompt'] as OnCallRotationData | undefined
    if (rotation?.joinRotation == null) return { status: RequirementStatus.PENDING }
    const tools = data['incident_tools_prompt'] as IncidentToolsData | undefined
    if (rotation.joinRotation && !tools?.tools) return { status: RequirementStatus.WARNING, reason: 'No incident tooling listed for an on-call volunteer' }
    return { status: RequirementStatus.MET }
  }
}

export const assess_incident_response_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'assess_incident_response_req',
  title: 'Assess Incident Response',
  navTitle: 'Assess Incident Response',
  description: 'Assess Incident Response',
  promptKeys: ['assess_incident_response_prompt'],
  resolve: (data, config) => {
    const assessment = data['assess_incident_response_prompt'] as AssessIncidentResponseData | undefined
    if (assessment?.incidentsCredible == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

/**
 * Cross-program dependency lab: this program waits on a reviewer question that is only asked on
 * Operations & Infrastructure. Nothing under this requirement is shown, so the reviewer of this program has
 * nothing to answer here - the "Complete program tasks" panel is what names the other program and links to the
 * question. Off unless a period turns it on, so it does not hold up requests in the seeded periods.
 */
export const operations_career_rating_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'operations_career_rating_req',
  title: 'Operations career rating on file',
  navTitle: 'Operations career rating',
  description: 'Waits for the Operations & Infrastructure reviewer to rate the applicant\'s career response',
  promptKeysNoDisplay: ['rate_future_career_prompt'],
  configuration: {
    default: { waitForOperationsRating: false }
  },
  resolve: (data, config) => {
    if (!config?.waitForOperationsRating) return { status: RequirementStatus.NOT_APPLICABLE }
    const rating = data['rate_future_career_prompt'] as RateFutureCareerPromptData | undefined
    if (rating?.scoreInterestInCareer == null) return { status: RequirementStatus.PENDING, reason: 'Waiting on the Operations & Infrastructure career rating' }
    return { status: RequirementStatus.MET }
  }
}

/**
 * Reverse-lock lab: with operations_career_rating_req above and the shared recommendation-letter assessment, this makes
 * every reviewer question of Operations & Infrastructure one that this program also reads. A program that is review
 * complete locks the answers it read, for the whole request, so while this program is review complete "Edit answers" on
 * Operations & Infrastructure would open nothing: the API refuses that reverse and the reviewer can ask for it to happen
 * once this program is reopened. Nothing is shown or asked here, and it never holds this program back.
 */
export const operations_automation_assessment_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'operations_automation_assessment_req',
  title: 'Operations automation assessment on file',
  navTitle: 'Operations automation assessment',
  description: 'Notes whether the Operations & Infrastructure reviewer has assessed the applicant\'s automation evidence',
  promptKeysNoDisplay: [{ key: 'evidence_automation_prompt', gate: false }],
  resolve: (data, config) => {
    const assessment = data['evidence_automation_prompt'] as EvidenceAutomationPromptData | undefined
    if (assessment?.appropriateAutomation == null) return { status: RequirementStatus.NOT_APPLICABLE }
    return { status: RequirementStatus.MET }
  }
}
