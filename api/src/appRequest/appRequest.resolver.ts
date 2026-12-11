import { DateTime } from 'luxon'
import { sortby } from 'txstate-utils'
import { Arg, Ctx, FieldResolver, ID, Int, Mutation, Query, Resolver, Root } from 'type-graphql'
import { AppRequest, Application, AppRequestService, JsonData, RQContext, ApplicationService, AppRequestFilter, promptRegistry, AppRequestActions, AppRequestApplicableActions, Period, PeriodService, RequirementPromptService, ValidatedAppRequestResponse, AppRequestIndexCategory, IndexValue, AppRequestIndexDestination, IndexCategory, RequirementPrompt, AccessUser, AccessUserService, AppRequestActivity, AppRequestActivityFilters, Pagination, PaginationInfoWithTotalItems, Note, NoteService, AppRequestNoteFilters, countAppRequests, AppRequestApplicantCounts, CorrectionOutstanding, ReclaimOutcome, AppRequestPhase, ApplicationStatusFilter, applicationMatchesStatusFilter } from '../internal.js'

@Resolver(of => AppRequest)
export class AppRequestResolver {
  @Query(returns => [AppRequest])
  async appRequests (@Ctx() ctx: RQContext, @Arg('filter', { nullable: true }) filter?: AppRequestFilter, @Arg('paged', { nullable: true }) paged?: Pagination) {
    return await ctx.executePaginated('appRequests', paged, new PaginationInfoWithTotalItems(), async pageInfo => {
      return await ctx.svc(AppRequestService).find(filter, paged, pageInfo)
    })
  }

  @Query(returns => Int)
  async countAppRequests (@Ctx() ctx: RQContext, @Arg('filter', { nullable: true }) filter?: AppRequestFilter) {
    return await ctx.svc(AppRequestService).count(filter)
  }

  @Query(returns => AppRequestApplicantCounts, { description: 'First-time vs returning applicant counts for the matching appRequests (see AppRequestApplicantCounts).' })
  async countAppRequestApplicants (@Ctx() ctx: RQContext, @Arg('filter', { nullable: true }) filter?: AppRequestFilter) {
    return await ctx.svc(AppRequestService).countApplicants(filter)
  }

  @FieldResolver(type => AccessUser)
  async applicant (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    const user = await ctx.svc(AccessUserService).findByInternalId(appRequest.userInternalId)
    if (!user) throw new Error('Applicant not found.')
    return user
  }

  @FieldResolver(type => [Application], { description: 'The applications on this request, one per program. Pass programKeys and/or statuses to receive only some of them: a screen that shows one program should not download every program\'s requirement and prompt tree, and a list filtered with AppRequestFilter.programKeys / applicationStatuses can pass the same values here to receive only the applications that matched. When both are given the same application must match both, as in the filter.' })
  async applications (
    @Ctx() ctx: RQContext,
    @Root() appRequest: AppRequest,
    @Arg('programKeys', type => [String], { nullable: true }) programKeys?: string[],
    @Arg('statuses', type => [ApplicationStatusFilter], { nullable: true, description: 'Only applications matching one of these entries (OR).' }) statuses?: ApplicationStatusFilter[]
  ) {
    let applications = await ctx.svc(ApplicationService).findByAppRequest(appRequest)
    if (programKeys?.length) {
      const wanted = new Set(programKeys)
      applications = applications.filter(a => wanted.has(a.programKey))
    }
    if (statuses?.length) applications = applications.filter(a => applicationMatchesStatusFilter(a, statuses))
    return applications
  }

  @FieldResolver(type => RequirementPrompt, { description: 'Retrieve a specific prompt by its ID. This is useful for the UI to get the full prompt data and configuration when trying to edit an individual prompt. We don\'t want to be downloading all the config data for everything up front.' })
  async prompt (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest, @Arg('promptId', type => ID) promptId: string) {
    const prompt = await ctx.svc(RequirementPromptService).findById(promptId)
    if (!prompt) throw new Error('Prompt not found.')
    return prompt
  }

  @FieldResolver(type => JsonData, { description: 'All data that has been gathered from the user for this request. It is a Record whose properties are the prompt keys and values are the data gathered by the corresponding prompt dialog.' })
  async data (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest, @Arg('schemaVersion', { nullable: true, description: 'Provide the schemaVersion at the time the UI was built. Will throw an error if the client is too old, so it knows to refresh.' }) savedAtVersion?: string) {
    if (savedAtVersion && savedAtVersion < promptRegistry.latestMigration()) throw new Error('Client is out of date. Please refresh.')
    return await ctx.svc(AppRequestService).getData(appRequest.internalId)
  }

  @FieldResolver(type => [AppRequestIndexCategory], { description: 'Indexes associated with the App Request. These are pieces of data extracted from the App Request by individual prompts in the ReqQuest project. They have several uses such as filtering App Requests and enriching list views.' })
  async indexCategories (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest, @Arg('for', type => AppRequestIndexDestination, { nullable: true, description: 'Returns indexes that are flagged to appear in this destination. Also sorts for this destination.' }) forDestination?: AppRequestIndexDestination) {
    const cats = promptRegistry.indexCategories.map(category => new AppRequestIndexCategory(category, appRequest.tags?.[category.category] ?? []))
    return forDestination
      ? sortby(cats.filter(cat => cat[forDestination] > 0), forDestination, true)
      : cats
  }

  @FieldResolver(type => Period, { description: 'The period this appRequest is associated with.' })
  async period (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    const period = await ctx.svc(PeriodService).findById(appRequest.periodId)
    if (!period) throw new Error('Somehow the period is missing for this appRequest.')
    return period
  }

  @FieldResolver(type => String, { nullable: true, description: 'The most pertinent status reason for this app request. The logic is complicated and depends on the AppRequest\'s status.' })
  async statusReason (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return await ctx.svc(AppRequestService).getStatusReason(appRequest)
  }

  @FieldResolver(type => [Note], { description: 'Notes attached to this app request. Notes are internal only and only visible to reviewers. They are not visible to applicants.' })
  async notes (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest, @Arg('filter', { nullable: true }) filter?: AppRequestNoteFilters) {
    return await ctx.svc(NoteService).findByAppRequestId(appRequest.id, filter)
  }

  @FieldResolver(type => [Note], { description: 'Notes attached to other app requests from this same applicant. Useful for providing context information from previous applications.' })
  async otherNotes (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest, @Arg('filter', { nullable: true }) filter?: AppRequestNoteFilters) {
    return (await ctx.svc(NoteService).findByApplicantInternalId(appRequest.userInternalId, filter)).filter(note => note.appRequestId !== appRequest.id)
  }

  @FieldResolver(type => [CorrectionOutstanding], { description: 'The prompts still waiting on the applicant while the request is in review: invalidated answers, follow-up questions a correction revealed, and earlier answers a correction brought back that need confirming. Listed whether or not they have been released yet (see correctionsRequestedAt), across every application, with the programs each one holds. Prompts the applicant could not act on are left out - for example one locked by another program that is already past review. Empty for non-reviewers.' })
  async correctionsOutstanding (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return await ctx.svc(AppRequestService).getCorrectionsOutstanding(appRequest)
  }

  @FieldResolver(type => DateTime, { nullable: true, description: 'When this request was last returned to the applicant, while it is still with them. Null once it has been submitted again or reclaimed, and on a request returned before returns were recorded.' })
  returnedToApplicantAt (@Root() appRequest: AppRequest) {
    return appRequest.phase === AppRequestPhase.STARTED ? appRequest.snapshotAt : undefined
  }

  @FieldResolver(type => ReclaimOutcome, { nullable: true, description: 'What reclaiming this request from the applicant would do right now (see reclaimFromApplicant), so a reviewer can be warned before the applicant\'s changes are discarded. Null unless the viewer may reclaim it.' })
  async reclaimOutcome (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return await ctx.svc(AppRequestService).reclaimOutcome(appRequest)
  }

  @FieldResolver(type => DateTime, { nullable: true, description: 'When the applicant last saved an answer since corrections were released, so a reviewer can tell a correction in progress from one that has stalled. Null when nothing is released, the applicant has saved nothing yet, or the viewer is not a reviewer.' })
  async correctionsLastApplicantSaveAt (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return await ctx.svc(AppRequestService).getCorrectionsLastApplicantSave(appRequest)
  }

  @FieldResolver(type => AppRequestActions, { description: 'Actions the user can take on this app request.' })
  actions (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return appRequest
  }

  @FieldResolver(type => AppRequestApplicableActions, { description: 'Actions that could ever apply to this user on this app request, ignoring its current state. See AppRequestApplicableActions.' })
  applicableActions (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return appRequest
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Update the data for a prompt in this app request.' })
  async updatePrompt (@Ctx() ctx: RQContext, @Arg('promptId', type => ID) promptId: string, @Arg('data', type => JsonData) data: any, @Arg('validateOnly', { nullable: true }) validateOnly?: boolean, @Arg('dataVersion', type => Int, { nullable: true, description: 'The data version of the app request at the time this prompt was loaded. If provided, the API will perform an optimistic concurrency check and fail the update if someone else has updated the data in the meantime.' }) dataVersion?: number, @Arg('overrideInvalidated', { nullable: true }) overrideInvalidated?: boolean) {
    const prompt = await ctx.svc(RequirementPromptService).findById(promptId)
    if (!prompt) throw new Error('Prompt not found.')
    return await ctx.svc(RequirementPromptService).update(prompt, data, validateOnly, dataVersion, overrideInvalidated)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Create a new app request.' })
  async createAppRequest (@Ctx() ctx: RQContext, @Arg('periodId', type => ID) periodId: string, @Arg('login', type => String) login: string, @Arg('validateOnly', { nullable: true }) validateOnly?: boolean) {
    return await ctx.svc(AppRequestService).create(periodId, login, validateOnly)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Submit the app request. Applications whose program has no reviewer questions (no PREAPPROVAL or APPROVAL requirements) advance on their own into their first blocking workflow stage or to REVIEW_COMPLETE; when nothing is left to review, the review is completed automatically as well. Applications ruled out before submission (PREQUAL or QUALIFICATION) do not hold that back.' })
  async submitAppRequest (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).submit(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Return the app request to the applicant phase. This is only available if the app request is in a state that allows returning. Any application in a blocking workflow stage is taken out of it: once resubmitted the request is reviewed again from the start and must be advanced back into workflow. Reviewer answers are kept.' })
  async returnToApplicant (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).returnToApplicant(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Take a request back into review from the applicant it was returned to, for when they do not resubmit it. Only available while the version that was returned is still on file, which it is from the return until the next submission. If the applicant could submit the request as it stands, it goes into review with their current answers. Otherwise the returned version is restored; when that would discard answers the applicant has changed, discardChanges must be true or the mutation reports an error and does nothing. See AppRequest.reclaimOutcome to know beforehand. Either way the request is reviewed again as a resubmission is.' })
  async reclaimFromApplicant (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string, @Arg('discardChanges', type => Boolean, { nullable: true, description: 'Confirms that the applicant\'s changes since the return may be discarded.' }) discardChanges?: boolean) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).reclaim(appRequest, discardChanges)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Release the outstanding corrections to the applicant while the app request stays in the review phase. The applicant may then change only the invalidated answers, answer any follow-up question a change reveals, and confirm an earlier answer a change brings back - each once. Reviewers keep working meanwhile. The release closes on its own when nothing is left for the applicant, so a later invalidation has to be released again. Sends the applicant one email listing what needs attention.' })
  async requestCorrections (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).requestCorrections(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Make an offer on the app request. If all applications are ineligible, or if there are no acceptance requirements, the applications will advance to the non-blocking workflow, or absent that, be marked complete.' })
  async completeReview (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).completeReview(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Return the app request to the review phase from acceptance, non-blocking workflow, or completion.' })
  async returnToReview (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).returnToReview(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'This is for the applicant to accept or reject the offer that was made based on their app request. The difference between accept and reject is determined by the status of the acceptance requirements. They will still "accept offer" after they answer that they do not want the offer. If there is non-blocking workflow on any applications, the first one in each will begin. Applications without non-blocking workflow will be advanced to the COMPLETE phase. If all applications are complete, the app request will be closed.' })
  async acceptOffer (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).acceptOffer(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Return the app request to the acceptance phase from non-blocking workflow or completion.' })
  async returnToOffer (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).returnToOffer(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Complete the app request. This is generally only available if request is in non-blocking workflow and all applications are complete.' })
  async completeRequest (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).completeRequest(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'If request is complete, undo and return to non-blocking workflow.' })
  async returnToNonBlocking (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).returnToNonBlocking(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Cancel or withdraw the app request, depending on its current phase. This is only available if the app request is in a cancellable state.' })
  async cancelAppRequest (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string, @Arg('dataVersion', type => Int, { nullable: true, description: 'If the user is currently viewing some of the app request details, include the dataVersion here to make the cancellation fail when the app request has been updated by another user.' }) dataVersion?: number) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).cancelRequest(appRequest, dataVersion)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Close the app request. Generally this is always available and will freeze the request/applications in their current phase/status.' })
  async closeAppRequest (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).close(appRequest)
  }

  @Mutation(returns => ValidatedAppRequestResponse, { description: 'Reopen the app request. This is only available if the app request is in a state that allows reopening.' })
  async reopenAppRequest (@Ctx() ctx: RQContext, @Arg('appRequestId', type => ID) appRequestId: string) {
    const appRequest = await ctx.svc(AppRequestService).findById(appRequestId)
    if (!appRequest) throw new Error('App request not found.')
    return await ctx.svc(AppRequestService).reopen(appRequest)
  }
}

@Resolver(of => AppRequestIndexCategory)
export class AppRequestIndexCategoryResolver {
  @Query(returns => [IndexCategory])
  async appRequestIndexes (@Ctx() ctx: RQContext, @Arg('categories', type => [String], { nullable: true }) categories?: string[], @Arg('for', type => AppRequestIndexDestination, { nullable: true, description: 'Returns indexes that are flagged to appear in this destination. Also sorts for this destination.' }) forDestination: AppRequestIndexDestination = AppRequestIndexDestination.LIST_FILTERS) {
    const cats = (categories?.length ? categories.map(c => promptRegistry.indexCategoryMap[c]) : promptRegistry.indexCategories).map(category => new IndexCategory(category))
    return forDestination
      ? sortby(cats.filter(cat => cat[forDestination] > 0), forDestination, true)
      : cats
  }

  @Query(returns => [IndexCategory])
  async userIndexes (@Arg('for', type => AppRequestIndexDestination, { nullable: true, description: 'Returns indexes that are flagged to appear in this destination. Also sorts for this destination.' }) forDestination: AppRequestIndexDestination = AppRequestIndexDestination.LIST_FILTERS) {
    // TODO KEVIN: report about all the indexes and otherIdentifiers the downstream has registered in the user indexes
  }

  @FieldResolver(type => [IndexValue])
  async values (@Ctx() ctx: RQContext, @Root() tagCategory: AppRequestIndexCategory) {
    return await Promise.all(tagCategory.tagStrings.map(async tag => new IndexValue(tag, await promptRegistry.getTagLabel(tagCategory.category, tag))))
  }
}

@Resolver(of => IndexCategory)
export class IndexCategoryResolver {
  @FieldResolver(type => [IndexValue])
  async values (@Ctx() ctx: RQContext, @Root() tagCategory: IndexCategory, @Arg('search', { nullable: true }) search?: string, @Arg('inUse', { nullable: true, description: 'If true, only return tags that are currently in use by app requests. This is useful for only presenting useful filters.' }) inUse?: boolean) {
    return (await promptRegistry.getAllTags(tagCategory.category, search, inUse)).map(tag => new IndexValue(tag.value, tag.label)) ?? []
  }
}

@Resolver(of => AppRequestActions)
export class AppRequestAccessResolver {
  @FieldResolver(returns => Boolean, { description: 'Whether the user can view this app request as a reviewer.' })
  review (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayViewAsReviewer(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may close this app request as a reviewer/admin. Separate from cancelling as the app request owner.' })
  close (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayClose(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may cancel this app request as the owner. Separate from closing as a reviewer/admin.' })
  cancel (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayCancel(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may reopen this app request, whether as the owner or as a reviewer/admin.' })
  reopen (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayReopen(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may submit this app request either as or on behalf of the owner.' })
  submit (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).maySubmit(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may return this app request to the applicant phase.' })
  returnToApplicant (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayReturnToApplicant(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may take this app request back into review from the applicant it was returned to. Only true while the request is with the applicant after a return.' })
  reclaimFromApplicant (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayReclaim(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may complete the review app request. Sends the app request to the acceptance phase, or if there is no acceptance phase, to the non-blocking workflow or completion.' })
  completeReview (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayCompleteReview(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may return the app request to the review phase from non-blocking workflow or completion. This does not cover reclaiming an offer - see reverseOffer for that. It also does not cover returning from completion to acceptance - see returnToOffer for that.' })
  returnToReview (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayReturnToReview(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may finalize the acceptance or denial of the offer. Sends the app request to non-blocking workflow (or completion).' })
  acceptOffer (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayAcceptOffer(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may return the app request to the acceptance phase from non-blocking workflow or completion.' })
  returnToOffer (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayReturnToOffer(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may complete the app request. All non-blocking workflow must be complete.' })
  completeRequest (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayCompleteRequest(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may return to the non-blocking workflow phase from completion.' })
  returnToNonBlocking (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayReturnToNonBlocking(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User is able to see the applicant UI. i.e. they are the applicant and the request is in the appropriate phase.' })
  viewApplyUI (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayViewApply(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User is able to see the corrections UI: they are the applicant, the request is still in review, and a reviewer has released corrections to them.' })
  viewCorrectionsUI (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayViewCorrections(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User may release the outstanding corrections to the applicant right now: the request is in review, nothing is released yet, and at least one outstanding correction is one the applicant can act on.' })
  async requestCorrections (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return await ctx.svc(AppRequestService).mayRequestCorrections(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User is able to see the acceptance UI. i.e. they are the applicant and the request is in the appropriate phase.' })
  viewAcceptUI (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayViewAccept(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User is able to create a new internal note on the app request.' })
  createNote (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(NoteService).mayAddNote(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User is able to create a new internal note on the app request.' })
  createPersistentNote (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(NoteService).mayCreatePersistent(appRequest)
  }
}

@Resolver(of => AppRequestApplicableActions)
export class AppRequestApplicableActionsResolver {
  @FieldResolver(returns => Boolean, { description: 'User holds the permission to close this app request as a reviewer/admin.' })
  close (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableClose(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to reopen this app request, whether as the owner or as a reviewer/admin.' })
  reopen (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableReopen(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to submit this app request either as or on behalf of the owner.' })
  submit (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableSubmit(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to return this app request to the applicant phase.' })
  returnToApplicant (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableReturnToApplicant(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to release corrections to the applicant while this app request stays in review.' })
  requestCorrections (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).mayRequestCorrectionsEver(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to reclaim this app request from the applicant after it has been returned to them.' })
  reclaimFromApplicant (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableReclaim(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to complete the review of this app request.' })
  completeReview (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableCompleteReview(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to return this app request to the review phase. False in a period with an acceptance phase.' })
  returnToReview (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableReturnToReview(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to finalize the acceptance or denial of the offer. False in a period with no acceptance phase.' })
  acceptOffer (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableAcceptOffer(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to return this app request to the acceptance phase. False in a period with no acceptance phase.' })
  returnToOffer (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableReturnToOffer(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to complete this app request.' })
  completeRequest (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableCompleteRequest(appRequest)
  }

  @FieldResolver(returns => Boolean, { description: 'User holds the permission to return this app request to the non-blocking workflow phase. False in a period with no non-blocking workflow.' })
  returnToNonBlocking (@Ctx() ctx: RQContext, @Root() appRequest: AppRequest) {
    return ctx.svc(AppRequestService).applicableReturnToNonBlocking(appRequest)
  }
}

@Resolver(of => AppRequestActivity)
export class AppRequestActivityResolver {
  @Query(type => [AppRequestActivity], { description: 'The activity log for this app request. This is a list of actions taken on the app request, such as submission, updating prompts, make an offer, add a note, etc. It will be sorted by the date of the activity in descending order.' })
  async appRequestActivity (
    @Ctx() ctx: RQContext,
    @Arg('id') id: string,
    @Arg('filters', type => AppRequestActivityFilters, { nullable: true, description: 'Filters to apply to the activity log. This can be used to filter by action type, date range, etc.' }) filters?: AppRequestActivityFilters,
    @Arg('paged', { nullable: true }) paged?: Pagination
  ) {
    return await ctx.executePaginated('appRequestsActivity', paged, new PaginationInfoWithTotalItems(), async pageInfo => {
      return await ctx.svc(AppRequestService).getActivityForAppRequest(id, pageInfo, filters, paged)
    })
  }

  @Query(type => [String], { description: 'The distinct action verbs that appear in the activity log for the associated app request, sorted alphabetically.' })
  async appRequestActivityActions (@Ctx() ctx: RQContext, @Arg('id') id: string) {
    return await ctx.svc(AppRequestService).getActivityActionsForAppRequest(id)
  }

  @Query(type => [AccessUser], { description: 'Everyone who appears in the activity log for the associated app request, as the user that performed an activity or as the admin impersonating them.' })
  async appRequestActivityUsers (@Ctx() ctx: RQContext, @Arg('id') id: string) {
    return await ctx.svc(AppRequestService).getActivityUsersForAppRequest(id)
  }

  @FieldResolver(type => AccessUser, { description: 'The user that performed the activity.' })
  async user (@Ctx() ctx: RQContext, @Root() activity: AppRequestActivity) {
    const user = await ctx.svc(AccessUserService).findByInternalId(activity.userInternalId)
    return user!
  }

  @FieldResolver(type => AccessUser, { nullable: true, description: 'If this activity was performed by an impersonated user, this will be the user that did the impersonation.' })
  async impersonatedBy (@Ctx() ctx: RQContext, @Root() activity: AppRequestActivity) {
    if (!activity.impersonatedBy) return undefined
    const user = await ctx.svc(AccessUserService).findByInternalId(activity.impersonatedBy)
    return user!
  }

  @FieldResolver(type => AppRequest, { description: 'The app request this activity is associated with.' })
  async appRequest (@Ctx() ctx: RQContext, @Root() activity: AppRequestActivity) {
    const appRequest = await ctx.svc(AppRequestService).findByInternalId(activity.appRequestInternalId)
    return appRequest!
  }
}
