import type { SchemaObject } from '@txstate-mws/fastify-shared'
import type { FromSchema } from 'json-schema-to-ts'
import { UploadInfoWithSumSchema } from './shared.models.js'

export const TechincalTroubleshootingSchema = {
  type: 'object',
  properties: {
    describeTechincalTroubleshooting: { type: 'string' },
    // optional, and absent means no, so requests answered before this field existed need no migration
    hadOutsideHelp: { type: 'boolean' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type TechincalTroubleshootingData = FromSchema<typeof TechincalTroubleshootingSchema>

export const TechnicalTroubleshootingHelpSchema = {
  type: 'object',
  properties: {
    describeHelp: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type TechnicalTroubleshootingHelpData = FromSchema<typeof TechnicalTroubleshootingHelpSchema>

export const AssessTechincalTroubleshootingSchema = {
  type: 'object',
  properties: {
    demonstrateTechincalTroubleshooting: { type: 'boolean' },
    complexity: { type: 'number' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type AssessTechincalTroubleshootingData = FromSchema<typeof AssessTechincalTroubleshootingSchema>

export const SupportCommunicationSchema = {
  type: 'object',
  properties: {
    describeSupportCommunication: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type SupportCommunicationData = FromSchema<typeof SupportCommunicationSchema>

export const AssessSupportCommunicationSchema = {
  type: 'object',
  properties: {
    clarity: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type AssessSupportCommunicationData = FromSchema<typeof AssessSupportCommunicationSchema>

export const MaintainSysDocumentationSchema = {
  type: 'object',
  properties: {
    maintainSysDocumentation: { type: 'boolean' },
    documentation: UploadInfoWithSumSchema
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type MaintainSysDocumentationData = FromSchema<typeof MaintainSysDocumentationSchema>

export const AssessMaintainSysDocumentationSchema = {
  type: 'object',
  properties: {
    clarity: { type: 'boolean' },
    comments: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type AssessMaintainSysDocumentationData = FromSchema<typeof AssessMaintainSysDocumentationSchema>

// incident response: the corrections lab for answers read by more than one applicant requirement (see applicationManagement.prompts.ts)
export const IncidentResponseSchema = {
  type: 'object',
  properties: {
    handledIncidents: { type: 'boolean' },
    describeIncident: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type IncidentResponseData = FromSchema<typeof IncidentResponseSchema>

export const IncidentToolsSchema = {
  type: 'object',
  properties: {
    tools: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type IncidentToolsData = FromSchema<typeof IncidentToolsSchema>

export const OnCallRotationSchema = {
  type: 'object',
  properties: {
    joinRotation: { type: 'boolean' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type OnCallRotationData = FromSchema<typeof OnCallRotationSchema>

export const AssessIncidentResponseSchema = {
  type: 'object',
  properties: {
    incidentsCredible: { type: 'boolean' },
    toolsVerified: { type: 'boolean' },
    notes: { type: 'string' }
  },
  additionalProperties: false
} as const satisfies SchemaObject
export type AssessIncidentResponseData = FromSchema<typeof AssessIncidentResponseSchema>
