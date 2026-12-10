import { MutationMessage, PromptDefinition, InvalidatedResponse } from '@reqquest/api'
import { AssessIncidentResponseData, AssessIncidentResponseSchema, IncidentResponseData, IncidentResponseSchema, IncidentToolsData, IncidentToolsSchema, OnCallRotationData, OnCallRotationSchema, AssessMaintainSysDocumentationData, AssessMaintainSysDocumentationSchema, AssessSupportCommunicationData, AssessSupportCommunicationSchema, AssessTechincalTroubleshootingData, AssessTechincalTroubleshootingSchema, MaintainSysDocumentationData, MaintainSysDocumentationSchema, SupportCommunicationData, SupportCommunicationSchema, TechincalTroubleshootingData, TechincalTroubleshootingSchema, TechnicalTroubleshootingHelpData, TechnicalTroubleshootingHelpSchema } from '../models/index.js'
import { MutationMessageType } from '@txstate-mws/graphql-server'
import { fileHandler } from 'fastify-txstate'
import { OptOutData, OptOutSchema } from '../models/optOut.models.js'
import { wait } from '../../../utils.js'

export const application_management_opt_out_prompt: PromptDefinition<OptOutData> = {
  key: 'application_management_opt_out_prompt',
  title: 'Application management',
  description: 'Opt Out',
  schema: OptOutSchema,
  optOut: true,
  preload: () => {
    return {
      optOut: false,
      optInUnderstand: false,
      optOutUnderstand: false
    }
  },
  validate: (data, config) => {
    return []
  }
}

export const technical_troubleshooting_prompt: PromptDefinition<TechincalTroubleshootingData> = {
  key: 'technical_troubleshooting_prompt',
  title: 'Technical Troubleshooting',
  description: 'Technical Troubleshooting',
  schema: TechincalTroubleshootingSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.describeTechincalTroubleshooting == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'describeTechincalTroubleshooting' })

    return messages
  },
  invalidUponChange: [{ promptKey: 'assess_technical_troubleshooting_prompt' }]
}

/**
 * Follow-up to technical_troubleshooting_prompt, asked only when the applicant says they had outside
 * help. It is here to exercise targeted corrections: a reviewer can send the first prompt back, and
 * the applicant's corrected answer can then reveal this one (never answered) or bring it back with
 * an answer from before they changed their mind (needs confirming).
 */
export const technical_troubleshooting_help_prompt: PromptDefinition<TechnicalTroubleshootingHelpData> = {
  key: 'technical_troubleshooting_help_prompt',
  title: 'Outside Help With Troubleshooting',
  description: 'Outside Help With Troubleshooting',
  schema: TechnicalTroubleshootingHelpSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.describeHelp == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'describeHelp' })
    return messages
  },
  invalidUponChange: [{ promptKey: 'assess_technical_troubleshooting_prompt' }]
}

export const assess_technical_troubleshooting_prompt: PromptDefinition<AssessTechincalTroubleshootingData> = {
  key: 'assess_technical_troubleshooting_prompt',
  title: 'Assess Technical Troubleshooting',
  description: 'Assess Technical Troubleshooting',
  schema: AssessTechincalTroubleshootingSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.complexity == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'complexity' })
    if (data.demonstrateTechincalTroubleshooting == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: '.demonstrateTechincalTroubleshooting' })

    return messages
  },
  preload: async (data, config) => {
    await wait(1000) // simulate a long-running preload operation
    return {
      demonstrateTechincalTroubleshooting: true,
      complexity: 1
    }
  },
  invalidUponChange: (data: any, config: any, appRequestData: Record<string, any>, allPeriodConfig: Record<string, any>) => {
    const invalidatedResponse: InvalidatedResponse[] = []
    if (data && !data.demonstrateTechincalTroubleshooting) {
      invalidatedResponse.push({ promptKey: 'technical_troubleshooting_prompt', reason: 'Troubleshooting was poorly described, make changes and resubmit' },
                              { promptKey: 'critical_thinking_prompt', reason: 'Need to find out why someone bad at technical troubleshooting would be good at critical thinking'},
                              { promptKey: 'application_management_opt_out_prompt', reason: 'TEST:  Should never see.  We do not want inadvertent typos/copies, where we invalidate an optOut prompt and break forward flow allowance'})
    }
    return invalidatedResponse
  },
  validUponChange: (data: any, config: any, appRequestData: Record<string, any>, allPeriodConfig: Record<string, any>) => {
    return (data && data.demonstrateTechincalTroubleshooting)
      ? ['technical_troubleshooting_prompt', 'critical_thinking_prompt']
      : []
  }
}

export const support_communication_prompt: PromptDefinition<SupportCommunicationData> = {
  key: 'support_communication_prompt',
  title: 'Support Communication',
  description: 'Support Communication',
  schema: SupportCommunicationSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.describeSupportCommunication == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'describeSupportCommunication' })

    return messages
  }
}

export const assess_support_communication_prompt: PromptDefinition<AssessSupportCommunicationData> = {
  key: 'assess_support_communication_prompt',
  title: 'Assess Support Communication',
  description: 'Assess Support Communication',
  schema: AssessSupportCommunicationSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.clarity == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'clarity' })

    return messages
  }
}

export const maintain_sys_documentation_prompt: PromptDefinition<MaintainSysDocumentationData> = {
  key: 'maintain_sys_documentation_prompt',
  title: 'Maintain System Documentation',
  description: 'Maintain System Documentation',
  schema: MaintainSysDocumentationSchema,
  preProcessData: async (data, ctx, appRequest, appRequestData, config, db, validateOnly) => {
    if (validateOnly) return data
    if (data.documentation) {
      for await (const file of ctx.files()) {
        const { checksum, size } = await fileHandler.put(file.stream)
        data.documentation.shasum = checksum
        break // easy out for single file upload
      }
    }
    return data
  },
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (!data.maintainSysDocumentation) messages.push({ type: MutationMessageType.warning, message: 'Try yes', arg: 'maintainSysDocumentation' })

    return messages
  }
}

export const assess_maintain_sys_documentation_prompt: PromptDefinition<AssessMaintainSysDocumentationData> = {
  key: 'assess_maintain_sys_documentation_prompt',
  title: 'Assess Maintain System Documentation',
  description: 'Assess Maintain System Documentation',
  schema: AssessMaintainSysDocumentationSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.clarity == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'clarity' })

    return messages
  }
}

/**
 * Incident response is the corrections lab for answers that more than one applicant requirement reads.
 * `incident_tools_prompt` is shown under incident_response_req and also read, without being shown, by
 * on_call_rotation_req, so it cannot be corrected while the request stays in review:
 *   - a reviewer who sends it back is told the request has to be returned to the applicant;
 *   - a correction of `incident_response_prompt` (read by incident_response_req alone, so a normal targeted
 *     correction) that brings back an earlier tools answer lets the applicant confirm it but not change it;
 *   - the same correction revealing a tools question never answered leaves it for the applicant to answer after a return.
 */
export const incident_response_prompt: PromptDefinition<IncidentResponseData> = {
  key: 'incident_response_prompt',
  title: 'Incident Response',
  description: 'On-call incident response experience',
  schema: IncidentResponseSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.handledIncidents == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'handledIncidents' })
    if (data.handledIncidents && !data.describeIncident) messages.push({ type: MutationMessageType.error, message: 'Please describe an incident you helped resolve', arg: 'describeIncident' })
    return messages
  },
  invalidUponChange: [{ promptKey: 'assess_incident_response_prompt' }]
}

export const incident_tools_prompt: PromptDefinition<IncidentToolsData> = {
  key: 'incident_tools_prompt',
  title: 'Incident Tools',
  description: 'Incident and monitoring tools used',
  schema: IncidentToolsSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (!data.tools) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'tools' })
    return messages
  },
  invalidUponChange: [{ promptKey: 'assess_incident_response_prompt' }]
}

export const on_call_rotation_prompt: PromptDefinition<OnCallRotationData> = {
  key: 'on_call_rotation_prompt',
  title: 'On-Call Rotation',
  description: 'Interest in the on-call rotation',
  schema: OnCallRotationSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.joinRotation == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'joinRotation' })
    return messages
  }
}

export const assess_incident_response_prompt: PromptDefinition<AssessIncidentResponseData> = {
  key: 'assess_incident_response_prompt',
  title: 'Assess Incident Response',
  description: 'Assess Incident Response',
  schema: AssessIncidentResponseSchema,
  validate: (data, config) => {
    const messages: MutationMessage[] = []
    if (data.incidentsCredible == null) messages.push({ type: MutationMessageType.error, message: 'This field is required', arg: 'incidentsCredible' })
    return messages
  },
  invalidUponChange: (data: any) => {
    const invalidatedResponse: InvalidatedResponse[] = []
    // read by incident_response_req alone: this goes back as a targeted correction
    if (data?.incidentsCredible === false) invalidatedResponse.push({ promptKey: 'incident_response_prompt', reason: 'Our records show on-call incident work. Please review your answer.' })
    // also read by on_call_rotation_req: the reviewer is told to return the request instead
    if (data?.toolsVerified === false) invalidatedResponse.push({ promptKey: 'incident_tools_prompt', reason: 'We could not verify the tools you listed. Please review your answer.' })
    return invalidatedResponse
  },
  validUponChange: (data: any) => [
    ...(data?.incidentsCredible === true ? ['incident_response_prompt'] as const : []),
    ...(data?.toolsVerified === true ? ['incident_tools_prompt'] as const : [])
  ]
}
