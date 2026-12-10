import { Arg, Ctx, FieldResolver, Query, Resolver, Root } from 'type-graphql'
import { ApplicationRequirementService, AppRequestService, JsonData, Prompt, promptRegistry, RequirementPrompt, RequirementPromptService, RQContext, ConfigurationService, Configuration, PeriodPrompt, PeriodPromptActions, RequirementPromptActions, CorrectionCaused, PeriodPromptService, ApplicationRequirement, periodConfigCache } from '../internal.js'

@Resolver(of => Prompt)
export class PromptResolver {
  @Query(returns => [Prompt])
  async prompts (@Ctx() ctx: RQContext) {
    return promptRegistry.list().map(def => new Prompt(def))
  }
}

@Resolver(of => RequirementPrompt)
export class RequirementPromptResolver {
  @FieldResolver(type => JsonData, { nullable: true, description: 'The data that has been gathered from the user in response to this prompt. The schema is controlled by the question\'s implementation.' })
  async data (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt, @Arg('schemaVersion', { nullable: true, description: 'Provide the schemaVersion at the time the UI was built. Will throw an error if the client is too old, so it knows to refresh.' }) savedAtVersion?: string) {
    if (savedAtVersion && savedAtVersion < promptRegistry.latestMigration()) throw new Error('Client is out of date. Please refresh.')
    const appRequestData = await ctx.svc(AppRequestService).getData(requirementPrompt.appRequestInternalId)
    return appRequestData[requirementPrompt.definition.key]
  }

  @FieldResolver(type => Boolean, { description: 'Identifies if the prompt already has saved data.  Assists in determining if the user has previously interacted with this prompt.' })
  async hasSavedData (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return await ctx.svc(RequirementPromptService).hasSavedData(requirementPrompt)
  }

  @FieldResolver(type => JsonData, { nullable: true, description: 'Any data that the API needs to provide to the UI to build the prompt form properly. For instance, it could pull reference information from an external system, e.g. a student\'s course schedule, for display in the prompt dialog. Null if the user is not currently allowed to update the prompt.' })
  async fetchedData (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt, @Arg('schemaVersion', { nullable: true, description: 'Provide the schemaVersion at the time the UI was built. Will throw an error if the client is too old, so it knows to refresh.' }) savedAtVersion?: string) {
    if (savedAtVersion && savedAtVersion < promptRegistry.latestMigration()) throw new Error('Client is out of date. Please refresh.')
    if (!ctx.svc(RequirementPromptService).mayUpdate(requirementPrompt)) return undefined
    return await ctx.svc(RequirementPromptService).getFetchData(requirementPrompt)
  }

  @FieldResolver(type => JsonData, { nullable: true, description: 'Preload data that has been generated according to the prompt definition. For example, a prompt might query the database for answers given in previous requests or query an external API to learn facts about the user.' })
  async preloadData (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt, @Arg('schemaVersion', { nullable: true, description: 'Provide the schemaVersion at the time the UI was built. Will throw an error if the client is too old, so it knows to refresh.' }) savedAtVersion?: string) {
    if (savedAtVersion && savedAtVersion < promptRegistry.latestMigration()) throw new Error('Client is out of date. Please refresh.')
    return await ctx.svc(RequirementPromptService).getPreloadData(requirementPrompt)
  }

  @FieldResolver(type => JsonData, { nullable: true, description: 'Prestage data that has been generated according to the prompt definition. A prompt might require data that should only be modified API side (not client manipulable), such as user specific info sourced from other systems.' })
  async prestageData (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt, @Arg('schemaVersion', { nullable: true, description: 'Provide the schemaVersion at the time the UI was built. Will throw an error if the client is too old, so it knows to refresh.' }) savedAtVersion?: string) {
    if (savedAtVersion && savedAtVersion < promptRegistry.latestMigration()) throw new Error('Client is out of date. Please refresh.')
    return await ctx.svc(RequirementPromptService).getPrestage(requirementPrompt)
  }

  @FieldResolver(type => JsonData, { description: 'The configuration data for this prompt in the app request\'s period.' })
  async configurationData (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return await ctx.svc(RequirementPromptService).getConfigData(requirementPrompt) ?? {}
  }

  @FieldResolver(type => JsonData, { description: 'Extra configuration data that is relevant for this prompt. This configuration is explicitly gathered from related requirements and prompts by the gatherConfig function in the prompt definition.' })
  async gatheredConfigData (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return await ctx.svc(RequirementPromptService).getGatheredConfigData(requirementPrompt)
  }

  @FieldResolver(type => ApplicationRequirement, { description: 'The requirement that this prompt is associated with.' })
  async requirement (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return ctx.svc(ApplicationRequirementService).findById(requirementPrompt.requirementId)
  }

  @FieldResolver(type => RequirementPromptActions, { description: 'Actions that the user can take on this prompt.' })
  actions (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return requirementPrompt
  }

  @FieldResolver(type => Boolean)
  async optOut (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return !!promptRegistry.get(requirementPrompt.key).optOut
  }

  @FieldResolver(type => [CorrectionCaused], { description: 'The applicant answers on this app request that the answer to this prompt invalidated and that still await correction (reviewer prompts it invalidated are not listed - they show as invalidated on their own rows), each with whether it keeps this prompt\'s application from advancing. Empty for anyone not viewing as a reviewer.' })
  async correctionsCaused (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return await ctx.svc(RequirementPromptService).getCorrectionsCaused(requirementPrompt)
  }

  @FieldResolver(type => Boolean, { description: 'True when this row exists only because its requirement listed the prompt in `promptKeysNoDisplay`' })
  noDisplay (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return ctx.svc(RequirementPromptService).isNoDisplay(requirementPrompt)
  }
}

@Resolver(of => RequirementPromptActions)
export class RequirementPromptActionsResolver {
  @FieldResolver(returns => Boolean)
  update (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return ctx.svc(RequirementPromptService).mayUpdate(requirementPrompt)
  }

  @FieldResolver(returns => Boolean, { description: 'True when the applicant, under released corrections, may re-save this answer unchanged to confirm it but not change it: a correction brought it back and other applicant requirements also read it.' })
  confirmOnly (@Ctx() ctx: RQContext, @Root() requirementPrompt: RequirementPrompt) {
    return ctx.svc(RequirementPromptService).mayOnlyConfirm(requirementPrompt)
  }
}

@Resolver(of => PeriodPrompt)
export class PeriodPromptResolver {
  @FieldResolver(type => Configuration, { description: 'The configuration for this prompt in the given period.' })
  async configuration (@Ctx() ctx: RQContext, @Root() periodPrompt: PeriodPrompt) {
    return ctx.svc(ConfigurationService).findByPeriodIdAndKey(periodPrompt.periodId, periodPrompt.key)
  }
}

@Resolver(of => PeriodPromptActions)
export class PeriodPromptAccessResolver {
  configure (@Ctx() ctx: RQContext, @Root() periodPrompt: PeriodPrompt) {
    return ctx.svc(PeriodPromptService).mayConfigure(periodPrompt)
  }
}
