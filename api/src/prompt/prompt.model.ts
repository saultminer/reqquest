import { Field, ID, InputType, ObjectType, registerEnumType } from 'type-graphql'
import { ApplicationPhase, AppRequestPhase, AppRequestStatusDB, PromptDefinitionProcessed, promptRegistry, PromptRow, RequirementStatus, RequirementType } from '../internal.js'
import { JsonData } from '../internal.js'
import { DEFAULT_EXPIRY } from '../util/crypto/hmac.js'

export const PROMPT_PRESTAGE_NS = '__prestage'

export enum PromptPreStagingRecurrence {
  NEVER = 'NEVER',
  ALWAYS = 'ALWAYS',
  INVALID = 'INVALID'
}

registerEnumType(PromptPreStagingRecurrence, {
  name: 'PromptPreStagingRecurrence',
  description: 'Determines how often the prestage prompt operation recurs.',
  valuesConfig: {
    NEVER: { description: 'The prestage prompt operation never recurs, only runs on first load of prompt when no prompt data exists. This is the default.' },
    ALWAYS: { description: 'The prestage prompt operation recurs every time the prompt is loaded.' },
    INVALID: { description: 'The prestage prompt operation recurs every time the prompt is loaded and has previously been invalidated by another prompt.' }
  }
})

export enum PromptVisibility {
  UNREACHABLE = 'UNREACHABLE',
  APPLICATION_DUPE = 'APPLICATION_DUPE',
  REQUEST_DUPE = 'REQUEST_DUPE',
  AVAILABLE = 'AVAILABLE'
}
registerEnumType(PromptVisibility, {
  name: 'PromptVisibility',
  description: 'The visibility of a prompt on a request. This is used to determine whether the prompt should be shown to the user in the UI.',
  valuesConfig: {
    UNREACHABLE: { description: 'This RequirementPrompt cannot be reached, there is a requirement or prompt in front of it that could or already has disqualified the application.' },
    APPLICATION_DUPE: { description: 'This RequirementPrompt is a duplicate of a RequirementPrompt that already appears earlier in the same application (it could also be duplicated yet again in an earlier application). It should not be shown to applicants. The reviewer UI may or may not want to show these repeated dependencies.' },
    REQUEST_DUPE: { description: 'This RequirementPrompt is a duplicate of a RequirementPrompt that already appears earlier in the same app request, but it is the first appearance in its application. It should not be shown to applicants. The reviewer UI may or may not want to show these repeated dependencies.' },
    AVAILABLE: { description: 'This RequirementPrompt is available to be answered. It is the first appearance of this prompt in the App Request. It should be visible in both the applicant and reviewer UI.' }
  }
})

@ObjectType({ description: 'This is the generic definition of a prompt. It is not attached to an appRequest. We will use this type for the administration interface to allow administrators to grant access to prompts and edit their configuration.' })
export class Prompt {
  constructor (public definition: PromptDefinitionProcessed) {
    this.key = definition.key
    this.title = definition.title
    this.navTitle = definition.navTitle ?? definition.title
    this.authorizationKeys = { prompt: promptRegistry.authorizationKeys[definition.key] ?? [] }
  }

  @Field({ description: 'A human and machine readable identifier for the prompt. Will be used to match prompt data with UI and API code that handles it.' })
  key: string

  @Field({ description: 'A human readable title for the prompt. This is what will be shown to users.' })
  title: string

  @Field({ description: 'A human readable title for the prompt in the navigation. You probably want it to be shorter than the full title. If not provided, the title will be used.' })
  navTitle: string

  @Field({ nullable: true, description: 'A brief description of the prompt. This should be shown to administrators to help explain the full meaning of the prompt while assigning permissions or editing its configuration.' })
  description?: string

  authorizationKeys?: Record<string, string[]>
}

@ObjectType({ description: 'A RequestPrompt is an instance of a Prompt on a particular request. Once the user has answered the prompt, it contains the answer and the prompt status on that request.' })
export class RequirementPrompt extends Prompt {
  constructor (row: PromptRow) {
    super(promptRegistry.get(row.promptKey))
    this.internalId = row.id
    this.id = String(row.id)
    this.requirementInternalId = row.requirementId
    this.requirementId = String(row.requirementId)
    this.requirementKey = row.requirementKey
    this.requirementType = row.requirementType
    this.requirementStatus = row.requirementStatus
    this.promptKey = row.promptKey
    this.evaluationOrder = row.evaluationOrder
    this.programKey = row.programKey
    this.applicationInternalId = row.applicationId
    this.applicationId = String(row.applicationId)
    this.appRequestInternalId = row.appRequestId
    this.appRequestId = String(row.appRequestId)
    this.appRequestDbStatus = row.appRequestDbStatus
    this.appRequestDbPhase = row.appRequestDbPhase
    this.periodId = String(row.periodId)
    this.userInternalId = row.userId
    this.answered = !!row.answered
    this.invalidated = !!row.invalidated
    this.invalidatedReason = row.invalidatedReason ?? undefined
    this.invalidatedByPromptKey = row.invalidatedByPromptKey ?? undefined
    this.awaitingCorrection = !!row.awaitingCorrection
    this.visibility = row.visibility
    this.moot = !!row.moot
    this.locked = !!row.locked
    this.workflowStage = row.workflowStage ?? undefined
    this.applicationWorkflowStage = row.applicationWorkflowStage ?? undefined
    this.applicationPhase = row.applicationPhase
    this.correctionsRequested = !!row.correctionsRequestedAt
  }

  static clone (prompt: RequirementPrompt) {
    return new RequirementPrompt({
      id: prompt.internalId,
      appRequestDbPhase: prompt.appRequestDbPhase,
      appRequestDbStatus: prompt.appRequestDbStatus,
      requirementKey: prompt.requirementKey,
      requirementType: prompt.requirementType,
      requirementStatus: prompt.requirementStatus,
      promptKey: prompt.promptKey,
      evaluationOrder: prompt.evaluationOrder,
      requirementId: prompt.requirementInternalId,
      appRequestId: prompt.appRequestInternalId,
      applicationId: prompt.applicationInternalId,
      periodId: Number(prompt.periodId),
      userId: prompt.userInternalId,
      programKey: prompt.programKey,
      answered: prompt.answered ? 1 : 0,
      moot: prompt.moot ? 1 : 0,
      locked: prompt.locked ? 1 : 0,
      invalidated: prompt.invalidated ? 1 : 0,
      invalidatedReason: prompt.invalidatedReason ?? null,
      invalidatedByPromptKey: prompt.invalidatedByPromptKey ?? null,
      awaitingCorrection: prompt.awaitingCorrection ? 1 : 0,
      visibility: prompt.visibility,
      applicationPhase: prompt.applicationPhase,
      workflowStage: prompt.workflowStage,
      applicationWorkflowStage: prompt.applicationWorkflowStage,
      correctionsRequestedAt: prompt.correctionsRequested ? new Date() : null
    })
  }

  @Field(type => ID)
  id: string

  @Field({ description: 'Whether the prompt has been answered on this request. Note that the answer may be marked invalidated, which means that even though it has been answered, the current answer can\'t be used and the user needs to answer it again.' })
  answered: boolean

  @Field({ description: 'When true, this prompt has been invalidated by the answer to another prompt. The `answered` field will remain true so be sure to check this field as well when determining whether the prompt is complete.' })
  invalidated: boolean

  @Field({ nullable: true, description: 'If the prompt has been invalidated, this may contain a reason why. It should be displayed to the user.' })
  invalidatedReason?: string

  @Field({ nullable: true, description: 'If the prompt has been invalidated, the key of the prompt whose answer invalidated it. Null when the prompt is not invalidated, or was invalidated before this was recorded.' })
  invalidatedByPromptKey?: string

  @Field({ description: 'True when this prompt is invalidated and that is keeping its application from advancing: the application reaches the prompt under a requirement that still decides its outcome. An invalidated prompt can be false here, when an earlier requirement already disqualified the application or the prompt is not reached in it. Computed by every evaluation, per application, so a prompt shared by several applications is true in each one it holds.' })
  awaitingCorrection: boolean

  @Field(type => PromptVisibility, { description: 'The visibility of the prompt on the request. This is used to determine whether the prompt should be shown to the user in the UI.' })
  visibility: PromptVisibility

  @Field({ description: 'This prompt\'s requirement follows a requirement that has already marked the application as ineligible. The prompt still has visibility of AVAILABLE OR REQUEST_DUPE OR APPLICATION_DUPE as normal, but should probably be shown to the user as disabled or not shown at all.' })
  moot: boolean

  internalId: number
  appRequestInternalId: number
  appRequestId: string
  appRequestTags?: Record<string, string[]>
  userInternalId: number
  applicationInternalId: number
  applicationId: string
  requirementInternalId: number
  requirementId: string
  evaluationOrder: number
  requirementKey: string
  requirementType: RequirementType
  requirementStatus: RequirementStatus
  promptKey: string
  programKey: string
  periodId: string
  appRequestDbStatus: AppRequestStatusDB
  appRequestDbPhase: AppRequestPhase
  workflowStage?: string
  applicationWorkflowStage?: string
  applicationPhase: ApplicationPhase
  locked: boolean
  correctionsRequested: boolean
}

@ObjectType()
export class RequirementPromptActions {}

@ObjectType({ description: 'An answer on the same app request that was invalidated by the answer to this prompt, and what that correction is holding up.' })
export class CorrectionCaused {
  @Field({ description: 'The key of the prompt that was invalidated.' })
  promptKey!: string

  @Field({ description: 'The title of the prompt that was invalidated.' })
  title!: string

  @Field({ nullable: true, description: 'The reason given for the invalidation.' })
  reason?: string

  @Field({ description: 'True when the invalidated answer keeps this prompt\'s own application from advancing. False when that application does not rest on it: an earlier requirement already disqualified the application, or it does not reach the invalidated prompt.' })
  holdsApplication!: boolean

  @Field(type => [String], { description: 'Titles of the other applications on the request that the invalidated answer keeps from advancing.' })
  otherProgramsHeld!: string[]

  @Field({ description: 'True when the invalidated answer is read by more than one applicant requirement, so it cannot be sent as a targeted correction: the request has to be returned to the applicant for it to change.' })
  requiresReturn!: boolean
}

@InputType()
export class RequirementPromptFilter {
  @Field(type => [ID], { nullable: true })
  ids?: string[]

  @Field(type => [ID], { nullable: true })
  appRequestIds?: string[]

  @Field(type => [ID], { nullable: true })
  applicationIds?: string[]

  @Field(type => [ID], { nullable: true })
  requirementIds?: string[]

  @Field(type => [String], { nullable: true })
  promptKeys?: string[]

  @Field({ nullable: true, description: 'When true only returns reachable prompts.' })
  reachable?: boolean

  @Field({ nullable: true, description: 'When true only returns answered prompts.' })
  answered?: boolean
}

@ObjectType()
export class PeriodPrompt extends Prompt {
  constructor (periodId: string, key: string) {
    super(promptRegistry.get(key))
    this.periodId = periodId
  }

  @Field()
  periodId: string
}

@InputType()
export class PeriodPromptKey {
  @Field()
  periodId!: string

  @Field()
  promptKey!: string
}

@InputType()
export class PeriodPromptFilters {
  @Field(type => [ID], { nullable: true, description: 'Return PeriodPrompts for these period IDs.' })
  periodIds?: string[]

  @Field(type => [String], { nullable: true, description: 'Return PeriodPrompts for these keys.' })
  promptKeys?: string[]

  @Field(type => [PeriodPromptKey], { nullable: true, description: 'Return PeriodPrompts by periodId and promptKey.' })
  periodPromptKeys?: PeriodPromptKey[]
}

@ObjectType()
export class PeriodPromptActions {}

ObjectType()

export class PromptPrestageServerData {
  constructor (appRequestId: number, promptKey: string) {
    this.appRequestId = appRequestId
    this.promptKey = promptKey
  }

  @Field(type => Number, { description: 'Prompt prestage server appRequestId' })
  appRequestId: number

  @Field(type => String, { description: 'Prompt prestage server appRequestId' })
  promptKey: string
}

export class PromptPrestageClientData {
  constructor (data: Record<string, any>, dataVersion?: number) {
    this.__iat = Math.floor(Date.now() / 1000)
    this.__exp = this.__iat + DEFAULT_EXPIRY
    this.__dv = dataVersion
    this.data = data
  }

  @Field(type => Number, { description: 'Prompt prestage package issued at' })
  __iat: number

  @Field(type => Number, { description: 'Prompt prestage package expiration' })
  __exp: number

  @Field(type => Number, { nullable: true, description: 'Prompt prestage package data version' })
  __dv?: number

  @Field(type => JsonData, { description: 'Prompt prestage client data content' })
  data: Record<string, any>
}

export class PromptPrestageDataNodes {
  @Field(type => PromptPrestageServerData, { nullable: true, description: 'Prompt prestage server fields, used for data signing.' })
  server?: PromptPrestageServerData

  @Field(type => PromptPrestageClientData, { description: 'Prompt prestage client data fields.' })
  client!: PromptPrestageClientData
}

@ObjectType()
export class PromptPrestagePackage {
  constructor (signature: string, nodes: PromptPrestageDataNodes) {
    this.signature = signature
    this.nodes = nodes
  }

  @Field(type => String, { description: 'Prompt prestage data signature' })
  signature: string

  @Field(type => PromptPrestageDataNodes, { description: 'Prompt prestage data nodes (server and client' })
  nodes: PromptPrestageDataNodes
}
