import { BaseService, MutationMessageType } from '@txstate-mws/graphql-server'
import { OneToManyLoader, PrimaryKeyLoader } from 'dataloader-factory'
import { DateTime } from 'luxon'
import { keyby, someAsync } from 'txstate-utils'
import {
  AuthService, AppRequest, getAppRequestData, getAppRequests, AppRequestFilter, AppRequestData,
  submitAppRequest, restoreAppRequest, updateAppRequestData, AppRequestStatusDB, ValidatedAppRequestResponse,
  AppRequestStatus, appRequestMakeOffer, getAppRequestTags, ApplicationRequirementService,
  recordAppRequestActivity, closeAppRequest, getAppRequestActivity, getAppRequestActivityActions,
  getAppRequestActivityUserInternalIds, AccessUserService, AppRequestActivityFilters, PeriodService,
  createAppRequest, Period, appConfig, AccessUser, ReqquestUser, AccessDatabase, cancelAppRequest,
  reopenAppRequest, appRequestReturnToApplicant, acceptOffer, ApplicationService, RequirementPromptService,
  AppRequestPhase, appRequestReturnToOffer, appRequestReturnToReview, promptRegistry,
  PaginationInfoWithTotalItems, Pagination, appRequestComplete, appRequestReturnToNonBlocking,
  countAppRequests, countAppRequestApplicants, getApplications, allApplicationsAutoCompleted, isPresubmissionIneligible, ApplicationPhase, programRegistry,
  promptInCorrectionSet, correctionNeedsReturn, appRequestRequestCorrections, getLastApplicantSaveSinceRelease, correctionsRequestedActivity, RequirementPromptServiceInternal, MailService,
  CORRECTION_CONFIRM_REASON, CorrectionState, appRequestReclaim, getReclaimOutcome, ReclaimOutcome, ReclaimNeedsConfirmationError, type Application, type CorrectionOutstanding, type RequirementPrompt
} from '../internal.js'
import { applicationPhaseNotifications, appRequestCreatedNotifications, appRequestNotifications } from '../util/notifications.js'

const phaseNames = {
  [AppRequestPhase.ACCEPTANCE]: 'offer acceptance',
  [AppRequestPhase.WORKFLOW_NONBLOCKING]: 'final workflow tasks',
  [AppRequestPhase.COMPLETE]: 'completion'
}

interface ActivityEntry {
  action: string
  description?: string
}

const appReqByIdLoader = new PrimaryKeyLoader({
  fetch: async (ids: string[]) => {
    return await getAppRequests({ ids })
  }
})

const appReqDataLoader = new PrimaryKeyLoader({
  fetch: async (ids: number[]) => {
    return await getAppRequestData(ids)
  }
})

const appReqTagsLoader = new PrimaryKeyLoader({
  fetch: async (appRequestIds: string[]) => {
    const tagLookup = await getAppRequestTags(appRequestIds)
    return appRequestIds.map(id => ({ id, tags: tagLookup[id] }))
  }
})

const activityByAppReqLoader = new OneToManyLoader({
  fetch: async (appRequestInternalIds: number[], filters?: AppRequestActivityFilters & { pageInfo: PaginationInfoWithTotalItems, paged?: Pagination }) => {
    return await getAppRequestActivity({ ...filters, appRequestInternalIds }, filters?.pageInfo, filters?.paged)
  },
  extractKey: row => row.appRequestInternalId
})

function rowNeedsReturn (p: RequirementPrompt) {
  return correctionNeedsReturn(p, p.requirementStatus, { phase: p.applicationPhase, workflowStageKey: p.applicationWorkflowStage })
}

export class AppRequestServiceInternal extends BaseService<AppRequest> {
  async find (filter?: AppRequestFilter, paged?: Pagination, pageInfo?: PaginationInfoWithTotalItems) {
    const countPromise = paged && pageInfo ? countAppRequests(filter) : 0
    const appRequests = await getAppRequests({ ...filter, ...paged })
    if (paged && pageInfo) {
      pageInfo.totalItems = await countPromise
      pageInfo.hasNextPage = paged?.perPage ? pageInfo.totalItems! > pageInfo.currentPage * paged.perPage : false
    }
    const reqLoader = this.loaders.get(appReqByIdLoader)
    const tagLoader = this.loaders.get(appReqTagsLoader)
    for (const appRequest of appRequests) {
      reqLoader.prime(appRequest.id, appRequest)
      tagLoader.prime(appRequest.id, { id: appRequest.id, tags: appRequest.tags! })
    }
    return appRequests
  }

  async findById (id: string) {
    const appRequest = await this.loaders.get(appReqByIdLoader).load(id)
    if (appRequest) {
      this.loaders.get(appReqTagsLoader).prime(id, { id, tags: appRequest.tags! })
    }
    return appRequest
  }

  async findByInternalId (internalId: number) {
    return await this.findById(String(internalId))
  }

  async findByIds (ids: string[]) {
    const appRequests = await this.loaders.loadMany(appReqByIdLoader, ids)
    for (const appRequest of appRequests) this.loaders.get(appReqTagsLoader).prime(appRequest.id, { id: appRequest.id, tags: appRequest.tags! })
    return appRequests
  }

  async findByInternalIds (internalIds: number[]) {
    return await this.findByIds(internalIds.map(id => String(id)))
  }

  async getData (appRequestInternalId: number) {
    const row = await this.loaders.get(appReqDataLoader).load(appRequestInternalId)
    if (!row) throw new Error('AppRequest not found')
    return row.data as AppRequestData ?? {}
  }

  async getActivityForAppRequest (appRequestInternalId: number, pageInfo: PaginationInfoWithTotalItems, filters?: AppRequestActivityFilters, paged?: Pagination) {
    return await this.loaders.get(activityByAppReqLoader, { ...filters, pageInfo, paged }).load(appRequestInternalId)
  }

  async getActivityActionsForAppRequest (appRequestInternalId: number) {
    return await getAppRequestActivityActions(appRequestInternalId)
  }

  async getActivityUserInternalIdsForAppRequest (appRequestInternalId: number) {
    return await getAppRequestActivityUserInternalIds(appRequestInternalId)
  }

  async updateData (appRequest: AppRequest, data: AppRequestData) {
    await updateAppRequestData(appRequest.internalId, data)
  }

  async restore (appRequest: AppRequest) {
    await restoreAppRequest(appRequest.internalId)
  }
}

export class AppRequestService extends AuthService<AppRequest> {
  protected raw = this.svc(AppRequestServiceInternal)

  preprocessFilter (filter?: AppRequestFilter) {
    filter ??= new AppRequestFilter()
    if (filter.own) filter.userInternalIds = [this.user?.internalId ?? -1]
    // Notes are reviewer-only and never visible to applicants.
    // non-reviewers should not be able to probe the existence/content of notes
    // (even on their own requests) by observing which requests match.
    // TODO: May need to add a mayViewNotes method.
    if (this.mayViewReviewerInterface()) filter.searchNotes = true
    return filter
  }

  async find (filter?: AppRequestFilter, paged?: Pagination, pageInfo?: PaginationInfoWithTotalItems) {
    filter = this.preprocessFilter(filter)
    return this.removeUnauthorized(await this.raw.find(filter, paged, pageInfo))
  }

  async count (filter?: AppRequestFilter) {
    filter = this.preprocessFilter(filter)
    return await countAppRequests(filter)
  }

  async countApplicants (filter?: AppRequestFilter) {
    filter = this.preprocessFilter(filter)
    return await countAppRequestApplicants(filter)
  }

  async findById (id: string) {
    return this.removeUnauthorized(await this.raw.findById(id))
  }

  async findByInternalId (internalId: number) {
    return await this.findById(String(internalId))
  }

  async findByIds (ids: string[]) {
    return this.removeUnauthorized(await this.raw.findByIds(ids))
  }

  async findByInternalIds (internalIds: number[]) {
    return await this.findByIds(internalIds.map(id => String(id)))
  }

  async getTags (appRequestId: string) {
    const { tags } = (await this.loaders.get(appReqTagsLoader).load(appRequestId))!
    return tags
  }

  async getData (appRequestInternalId: number) {
    const appRequest = await this.findByInternalId(appRequestInternalId)
    if (!appRequest) return {} as AppRequestData
    const reqPromptSvc = this.svc(RequirementPromptService)
    const [data, prompts] = await Promise.all([
      this.raw.getData(appRequestInternalId),
      // this will filter out unauthorized prompts so we can clean up the data object
      reqPromptSvc.findByAppRequest(appRequest)
    ])
    const cleanData: AppRequestData = { savedAtVersion: data.savedAtVersion }
    for (const p of prompts) {
      cleanData[p.key] = reqPromptSvc.mayViewUnredacted(p) ? data[p.key] : promptRegistry.get(p.key)?.exposeToApplicant?.(data[p.key])
    }
    return cleanData
  }

  async getStatusReason (appRequest: AppRequest) {
    if (appRequest.phase === AppRequestPhase.STARTED) {
      // TODO: implement different logic for different phases
    }
    // fallback to the first requirement with a status reason
    const requirements = await this.svc(ApplicationRequirementService).findByAppRequest(appRequest)
    return requirements.find(req => req.statusReason)?.statusReason
  }

  async recordActivity (appRequestId: number | string, action: string, info?: { data?: any, description?: string }) {
    await recordAppRequestActivity(appRequestId, this.user!.internalId, action, { ...info, impersonatedBy: this.impersonationUser?.internalId })
  }

  async getActivityForAppRequest (appRequestId: string, pageInfo: PaginationInfoWithTotalItems, filters?: AppRequestActivityFilters, paged?: Pagination) {
    const appRequest = await this.findById(appRequestId)
    if (!appRequest || !this.mayViewAsReviewer(appRequest)) return []
    return await this.svc(AppRequestServiceInternal).getActivityForAppRequest(appRequest.internalId, pageInfo, filters, paged)
  }

  async getActivityActionsForAppRequest (appRequestId: string) {
    const appRequest = await this.findById(appRequestId)
    if (!appRequest || !this.mayViewAsReviewer(appRequest)) return []
    return await this.svc(AppRequestServiceInternal).getActivityActionsForAppRequest(appRequest.internalId)
  }

  async getActivityUsersForAppRequest (appRequestId: string) {
    const appRequest = await this.findById(appRequestId)
    if (!appRequest || !this.mayViewAsReviewer(appRequest)) return []
    const internalIds = await this.svc(AppRequestServiceInternal).getActivityUserInternalIdsForAppRequest(appRequest.internalId)
    const users = await Promise.all(internalIds.map(async id => await this.svc(AccessUserService).findByInternalId(id)))
    return users.filter(u => u != null)
  }

  isOwn (appRequest: AppRequest) {
    return appRequest.userInternalId === this.user?.internalId
  }

  isInOpenPeriod (appRequest: AppRequest) {
    if (appRequest.periodOpensAt > DateTime.now()) return false // app request got created somehow in a future period - maybe the dates got changed?
    if (appRequest.periodArchivesAt == null) return true // no archive date means the period is still open
    return appRequest.periodArchivesAt > DateTime.now()
  }

  isClosed (appRequest: AppRequest) {
    return appRequest.dbStatus !== AppRequestStatusDB.OPEN
  }

  mayView (appRequest: AppRequest) {
    return this.isOwn(appRequest) || this.mayViewAsReviewer(appRequest)
  }

  mayViewAsReviewer (appRequest: AppRequest) {
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'review', appRequest.tags)
  }

  mayViewReviewerInterface () {
    return this.hasAnyControl('AppRequest', 'review')
  }

  mayViewApplicantDashboard () {
    return this.hasControl('AppRequestOwn', 'create')
  }

  mayViewApply (appRequest: AppRequest) {
    return this.isOwn(appRequest) && !this.isClosed(appRequest) && appRequest.phase === AppRequestPhase.STARTED
  }

  mayViewAccept (appRequest: AppRequest) {
    return this.isOwn(appRequest) && !this.isClosed(appRequest) && appRequest.phase === AppRequestPhase.ACCEPTANCE
  }

  mayCreate () {
    return this.hasAnyControl('AppRequestOwn', 'create')
  }

  mayCreateOther () {
    return this.hasControl('AppRequestPreReview', 'create')
  }

  async mayCreateInPeriodForUser (period: Period, user: AccessUser | ReqquestUser) {
    return await this.reasonMayNotCreateInPeriodForUser(period, user) == null
  }

  async reasonMayNotCreateInPeriodForUser (period: Period, user: AccessUser | ReqquestUser) {
    if (!this.svc(PeriodService).acceptingAppRequests(period)) return { message: `The period ${period.name} is not currently accepting requests.`, arg: 'periodId' }
    if (!this.mayCreate() && user.login === this.login) return { message: 'You may not create a request.' }
    if (!this.mayCreateOther() && user.login !== this.login) return { message: 'You may not create requests for other people.' }
    if (!appConfig.multipleRequestsPerPeriod) {
      const requests = 'internalId' in user
        ? await this.svc(AppRequestServiceInternal).find({ periodIds: [period.id], userInternalIds: [user.internalId] })
        : await this.svc(AppRequestServiceInternal).find({ periodIds: [period.id], logins: [user.login] })
      if (requests.length > 0) return { message: `A request already exists in ${period.name}.`, arg: 'login' }
    }
    return undefined
  }

  async mayCreateOwnInPeriod (period: Period) {
    if (!this.user) return false
    return await this.mayCreateInPeriodForUser(period, this.user)
  }

  mayCreateOtherInPeriod (period: Period) {
    return this.mayCreateOther() && this.svc(PeriodService).acceptingAppRequests(period)
  }

  async mayCreateInPeriod (period: Period) {
    return await this.mayCreateOwnInPeriod(period) || this.mayCreateOtherInPeriod(period)
  }

  async canCreateAny () {
    const periods = await this.svc(PeriodService).findOpen()
    return await someAsync(periods, async period => await this.mayCreateInPeriod(period))
  }

  async canCreateOwn () {
    if (!this.user) return false
    const periods = await this.svc(PeriodService).findOpen()
    return await someAsync(periods, async period => await this.mayCreateInPeriodForUser(period, this.user!))
  }

  async canCreateOther () {
    const periods = await this.svc(PeriodService).findOpen()
    return await someAsync(periods, async period => await this.mayCreateOtherInPeriod(period))
  }

  mayClose (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'close', appRequest.tags)
  }

  mayCancel (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (!this.isOwn(appRequest)) return false
    if (appRequest.phase === AppRequestPhase.STARTED) return this.hasControl('AppRequestOwn', 'cancel')
    if (appRequest.phase === AppRequestPhase.SUBMITTED) return this.hasControl('AppRequestOwnReview', 'withdraw', appRequest.tags)
    return false
  }

  mayReopen (appRequest: AppRequest) {
    if (!this.isClosed(appRequest)) return false
    if (this.isInOpenPeriod(appRequest)) {
      if (this.isOwn(appRequest)) {
        if (appRequest.dbStatus === AppRequestStatusDB.CANCELLED && this.hasControl('AppRequestOwn', 'uncancel')) return true
        if (appRequest.dbStatus === AppRequestStatusDB.WITHDRAWN && this.hasControl('AppRequestOwnReview', 'unwithdraw', appRequest.tags)) return true
        if (!this.hasControl('AppRequest', 'review_own')) return false
      }
      if (this.hasControl('AppRequest', 'reopen', appRequest.tags)) return true
    }
    return this.hasControl('AppRequest', 'reopen_any', appRequest.tags)
  }

  maySubmit (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (!this.isInOpenPeriod(appRequest)) return false
    if (appRequest.status !== AppRequestStatus.READY_TO_SUBMIT) return false
    return this.isOwn(appRequest) || this.hasControl('AppRequest', 'submit', appRequest.tags)
  }

  mayReturnToApplicant (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (appRequest.phase !== AppRequestPhase.SUBMITTED) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'return', appRequest.tags)
  }

  mayReclaim (appRequest: AppRequest) {
    if (!appRequest.snapshotAt) return false
    if (appRequest.phase !== AppRequestPhase.STARTED) return false
    if (this.isClosed(appRequest)) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'reclaim', appRequest.tags)
  }

  async reclaimOutcome (appRequest: AppRequest) {
    if (!this.mayReclaim(appRequest)) return undefined
    return await getReclaimOutcome(appRequest.internalId)
  }

  mayRequestCorrectionsEver (appRequest: AppRequest) {
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'request_corrections', appRequest.tags)
  }

  // The prompts the applicant could act on if corrections were released or can, when they are.
  async correctionSet (appRequest: AppRequest): Promise<RequirementPrompt[]> {
    if (appRequest.phase !== AppRequestPhase.SUBMITTED || this.isClosed(appRequest)) return []
    const prompts = await this.svc(RequirementPromptServiceInternal).findByAppRequest(appRequest)
    return prompts.filter(p => promptInCorrectionSet(p, p.requirementStatus, { phase: p.applicationPhase, workflowStageKey: p.applicationWorkflowStage }))
  }

  async mayRequestCorrections (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (appRequest.phase !== AppRequestPhase.SUBMITTED) return false
    if (appRequest.correctionsRequestedAt) return false
    if (!this.mayRequestCorrectionsEver(appRequest)) return false
    const set = await this.correctionSet(appRequest)
    // an answer too broad to correct in place needs the request returned, showing the rest would leave its program held anyway
    return set.length > 0 && !set.some(rowNeedsReturn)
  }

  mayViewCorrections (appRequest: AppRequest) {
    return this.isOwn(appRequest) && !this.isClosed(appRequest) && appRequest.phase === AppRequestPhase.SUBMITTED && appRequest.correctionsRequestedAt != null
  }

  async getCorrectionsOutstanding (appRequest: AppRequest): Promise<CorrectionOutstanding[]> {
    if (!this.mayViewAsReviewer(appRequest)) return []
    const rows = await this.correctionSet(appRequest)
    if (!rows.length) return []
    const applications = await this.svc(ApplicationService).findByAppRequest(appRequest)
    const outstanding = new Map<string, CorrectionOutstanding>()
    for (const row of rows) {
      let entry = outstanding.get(row.key)
      if (!entry) {
        const state = rowNeedsReturn(row)
          ? CorrectionState.NEEDS_RETURN
          : !row.awaitingCorrection
          ? CorrectionState.UNANSWERED
          : row.invalidatedReason === CORRECTION_CONFIRM_REASON ? CorrectionState.NEEDS_CONFIRMATION : CorrectionState.NOT_CORRECTED
        entry = { promptKey: row.key, title: row.title, state, reason: row.awaitingCorrection ? row.invalidatedReason : undefined, programsHeld: [] }
        outstanding.set(row.key, entry)
      }
      const title = applications.find(a => a.internalId === row.applicationInternalId)?.title
      if (title && !entry.programsHeld.includes(title)) entry.programsHeld.push(title)
    }
    return Array.from(outstanding.values())
  }

  async getCorrectionsLastApplicantSave (appRequest: AppRequest) {
    if (!appRequest.correctionsRequestedAt || !this.mayViewAsReviewer(appRequest)) return undefined
    const savedAt = await getLastApplicantSaveSinceRelease(appRequest.internalId, appRequest.userInternalId)
    return savedAt ? DateTime.fromJSDate(savedAt) : undefined
  }

  mayCompleteReview (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (appRequest.phase !== AppRequestPhase.SUBMITTED) return false
    if (appRequest.status !== AppRequestStatus.REVIEW_COMPLETE) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'offer', appRequest.tags)
  }

  mayReturnToOffer (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (!this.isAcceptancePeriod(appRequest.periodId)) return false
    if (![AppRequestPhase.WORKFLOW_NONBLOCKING, AppRequestPhase.COMPLETE].includes(appRequest.phase)) return false
    if (appRequest.phase === AppRequestPhase.COMPLETE && this.isNonBlockingWorkflowPeriod(appRequest.periodId)) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'return', appRequest.tags)
  }

  mayReturnToReview (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (this.isAcceptancePeriod(appRequest.periodId)) return false
    if (![AppRequestPhase.COMPLETE, AppRequestPhase.WORKFLOW_NONBLOCKING, AppRequestPhase.ACCEPTANCE].includes(appRequest.phase)) return false
    // cannot skip over acceptance phase if there is one
    if ([AppRequestPhase.WORKFLOW_NONBLOCKING, AppRequestPhase.COMPLETE].includes(appRequest.phase) && this.isAcceptancePeriod(appRequest.periodId)) return false
    // cannot skip over non-blocking workflow if there is some
    if (appRequest.phase === AppRequestPhase.COMPLETE && this.isNonBlockingWorkflowPeriod(appRequest.periodId)) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'review', appRequest.tags)
  }

  mayCompleteRequest (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (appRequest.phase === AppRequestPhase.COMPLETE) return false
    // appRequest.readyToComplete is computed for us by evaluateAppRequest and includes non-blocking workflow check and applications are all ready to complete
    if (!appRequest.readyToComplete) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'review', appRequest.tags)
  }

  mayReturnToNonBlocking (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (!this.isNonBlockingWorkflowPeriod(appRequest.periodId)) return false
    // available once the non-blocking workflow is finished, so a reviewer can reopen it to fix an
    // audit (non blocking working phase) answer.
    const nonBlockingFinished = appRequest.phase === AppRequestPhase.COMPLETE || (appRequest.phase === AppRequestPhase.WORKFLOW_NONBLOCKING && appRequest.readyToComplete)
    if (!nonBlockingFinished) return false
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', 'review', appRequest.tags)
  }

  mayAcceptOffer (appRequest: AppRequest) {
    if (this.isClosed(appRequest)) return false
    if (!this.isInOpenPeriod(appRequest)) return false
    if (appRequest.status !== AppRequestStatus.READY_TO_ACCEPT) return false
    return this.isOwn(appRequest) || this.hasControl('AppRequest', 'submit', appRequest.tags)
  }

  protected permittedAsReviewer (appRequest: AppRequest, control: string) {
    if (this.isOwn(appRequest) && !this.hasControl('AppRequest', 'review_own', appRequest.tags)) return false
    return this.hasControl('AppRequest', control, appRequest.tags)
  }

  applicableClose (appRequest: AppRequest) {
    return this.permittedAsReviewer(appRequest, 'close')
  }

  applicableReopen (appRequest: AppRequest) {
    if (this.hasControl('AppRequest', 'reopen_any', appRequest.tags)) return true
    if (this.isOwn(appRequest)) {
      if (this.hasControl('AppRequestOwn', 'uncancel')) return true
      if (this.hasControl('AppRequestOwnReview', 'unwithdraw', appRequest.tags)) return true
      // mayReopen checks review_own without tags, so this does too
      if (!this.hasControl('AppRequest', 'review_own')) return false
    }
    return this.hasControl('AppRequest', 'reopen', appRequest.tags)
  }

  applicableSubmit (appRequest: AppRequest) {
    return this.isOwn(appRequest) || this.hasControl('AppRequest', 'submit', appRequest.tags)
  }

  applicableReturnToApplicant (appRequest: AppRequest) {
    return this.permittedAsReviewer(appRequest, 'return')
  }

  applicableReclaim (appRequest: AppRequest) {
    return this.permittedAsReviewer(appRequest, 'reclaim')
  }

  applicableCompleteReview (appRequest: AppRequest) {
    return this.permittedAsReviewer(appRequest, 'offer')
  }

  applicableReturnToOffer (appRequest: AppRequest) {
    if (!this.isAcceptancePeriod(appRequest.periodId)) return false
    return this.permittedAsReviewer(appRequest, 'return')
  }

  applicableReturnToReview (appRequest: AppRequest) {
    // mayReturnToReview never allows this in a period with an acceptance phase
    if (this.isAcceptancePeriod(appRequest.periodId)) return false
    return this.permittedAsReviewer(appRequest, 'review')
  }

  applicableCompleteRequest (appRequest: AppRequest) {
    return this.permittedAsReviewer(appRequest, 'review')
  }

  applicableReturnToNonBlocking (appRequest: AppRequest) {
    if (!this.isNonBlockingWorkflowPeriod(appRequest.periodId)) return false
    return this.permittedAsReviewer(appRequest, 'review')
  }

  applicableAcceptOffer (appRequest: AppRequest) {
    if (!this.isAcceptancePeriod(appRequest.periodId)) return false
    return this.isOwn(appRequest) || this.hasControl('AppRequest', 'submit', appRequest.tags)
  }

  async create (periodId: string, login: string, validateOnly?: boolean) {
    if (!this.user) throw new Error('You must be logged in to create an app request.')
    if (login !== this.login) return await this.createOther(periodId, login, validateOnly)
    const period = await this.svc(PeriodService).findById(periodId)
    if (!period) throw new Error('Period not found')
    const response = new ValidatedAppRequestResponse({ success: true })
    const reason = await this.reasonMayNotCreateInPeriodForUser(period, this.user)
    if (reason) {
      if (reason.arg) response.addMessage(reason.message, reason.arg, MutationMessageType.error)
      else throw new Error(reason.message)
    }
    if (validateOnly || response.hasErrors()) return response
    const internalId = await createAppRequest(period.internalId, this.user!.internalId)
    return await this.afterCreate(internalId, response)
  }

  /**
   * I'm splitting this out because it's easier to think about it this way.
   *
   * When an administrator creates an app request for another user, they could be creating it
   * for someone who has never logged into our system, so we have to look them up externally.
   * Then we don't want to actually create the user record until the creation is finally being
   * committed (i.e. not validateOnly).
   */
  async createOther (periodId: string, login: string, validateOnly?: boolean) {
    const period = await this.svc(PeriodService).findById(periodId)
    const rqUser = await this.lookupUser(login)
    if (!period) throw new Error('Period not found')
    const response = new ValidatedAppRequestResponse({ success: true })
    if (!rqUser) response.addMessage('User not found.', 'login')
    else {
      const reason = await this.reasonMayNotCreateInPeriodForUser(period, rqUser)
      if (reason) {
        if (reason.arg) response.addMessage(reason.message, reason.arg, MutationMessageType.error)
        else throw new Error(reason.message)
      }
    }
    if (validateOnly || response.hasErrors()) return response
    // now that we're sure we want to create the app request, we can upsert the user
    const user = await AccessDatabase.upsertAccessUser(rqUser!)
    const internalId = await createAppRequest(period.internalId, user.internalId)
    return await this.afterCreate(internalId, response)
  }

  async afterCreate (internalId: number, response: ValidatedAppRequestResponse) {
    this.loaders.clear()
    response.appRequest = await this.findByInternalId(internalId)
    try {
      await appConfig.hooks?.appRequestStatus?.(this.ctx, response.appRequest!, undefined)
      await Promise.all(appRequestCreatedNotifications.map(n => n(this.ctx, response.appRequest!)))
    } catch (err) {
      console.error(err)
    }
    return response
  }

  async phaseChange (appRequest: AppRequest, check: (response: ValidatedAppRequestResponse) => Promise<void>, action: (response: ValidatedAppRequestResponse) => Promise<void>, activity: ActivityEntry | ActivityEntry[]) {
    const response = new ValidatedAppRequestResponse()
    await check(response)
    if (response.hasErrors()) return response
    const beforeApps = await this.svc(ApplicationService).findByAppRequest(appRequest)
    const beforeAppsByProgramKey = keyby(beforeApps, app => app.programKey)
    await action(response)
    if (response.hasErrors()) return response
    for (const entry of Array.isArray(activity) ? activity : [activity]) await this.recordActivity(appRequest.internalId, entry.action, { description: entry.description })
    this.loaders.clear()
    response.appRequest = (await this.findById(appRequest.id))!
    try {
      await appConfig.hooks?.appRequestStatus?.(this.ctx, response.appRequest!, appRequest.status)
      await Promise.all(appRequestNotifications.map(n => n(this.ctx, response.appRequest!, appRequest)))
      const applications = await this.svc(ApplicationService).findByAppRequest(response.appRequest!)
      for (const app of applications) {
        const oldPhase = beforeAppsByProgramKey[app.programKey]?.phase
        if (app.phase !== oldPhase) {
          await appConfig.hooks?.applicationPhase?.(this.ctx, response.appRequest!, app.programKey, oldPhase)
          await Promise.all(applicationPhaseNotifications.map(n => n(this.ctx, response.appRequest!, app, oldPhase)))
        }
      }
    } catch (err) {
      console.error(err)
    }
    return response
  }

  /** the phase a completed review moves the request into, decided per period */
  private reviewCompleteNextPhase (periodId: string) {
    if (this.isAcceptancePeriod(periodId)) return AppRequestPhase.ACCEPTANCE
    if (this.isNonBlockingWorkflowPeriod(periodId)) return AppRequestPhase.WORKFLOW_NONBLOCKING
    return AppRequestPhase.COMPLETE
  }

  /**
   * What follows a request entering review, whether the applicant submitted it or a reviewer reclaimed it:
   * record the applications that advanced on their own, and complete the request or its review when nothing
   * is left for a reviewer to do.
   */
  private async afterEnteringReview (appRequest: AppRequest, advanced: Application[], activity: ActivityEntry[]) {
    // applications with no reviewer questions move into their first trailing phase on their own
    for (const app of advanced) {
      const stageTitle = programRegistry.getWorkflowStageByKey(app.workflowStageKey)?.title
      activity.push({ action: 'Advanced', description: `${app.navTitle} to ${stageTitle ?? 'review complete'} automatically: no reviewer questions` })
    }
    const applications = await getApplications({ appRequestIds: [String(appRequest.internalId)] })
    if (allApplicationsAutoCompleted(applications)) {
      // when no program has anything left after submission, there is nothing for a reviewer to do, so the request completes now
      // regardless of whether the period has acceptance or non-blocking workflow, since no application takes part in either
      await appRequestComplete(appRequest.internalId)
      activity.push({ action: 'Completed', description: 'Request automatically: no review required' })
    } else if (applications.every(a => a.phase === ApplicationPhase.REVIEW_COMPLETE || a.phase === ApplicationPhase.COMPLETE || isPresubmissionIneligible(a))) {
      // nothing had reviewer questions, so there is no review for anyone to complete by hand: the same step as Complete Review.
      // an application ruled out before submission is skipped past review, so its reviewer questions do not hold the request
      const [submitted] = await getAppRequests({ internalIds: [appRequest.internalId] })
      if (submitted?.status === AppRequestStatus.REVIEW_COMPLETE) {
        const nextPhase = this.reviewCompleteNextPhase(appRequest.periodId)
        await appRequestMakeOffer(appRequest.internalId, nextPhase)
        activity.push({ action: 'Completed', description: `Review automatically, advanced to ${phaseNames[nextPhase]}` })
      }
    }
  }

  async submit (appRequest: AppRequest) {
    const activity: ActivityEntry[] = [{ action: 'Submitted', description: 'Request for review' }]
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.maySubmit(appRequest)) throw new Error('You may not submit this app request.')
      },
      async () => {
        await this.afterEnteringReview(appRequest, await submitAppRequest(appRequest.internalId), activity)
      },
      activity
    )
  }

  async completeReview (appRequest: AppRequest) {
    const nextPhase = this.reviewCompleteNextPhase(appRequest.periodId)
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayCompleteReview(appRequest)) throw new Error('You may not complete review of this app request.')
      },
      async () => {
        await appRequestMakeOffer(appRequest.internalId, nextPhase)
      },
      { action: 'Completed', description: `Review, advanced to ${phaseNames[nextPhase]}` }
    )
  }

  async returnToReview (appRequest: AppRequest) {
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayReturnToReview(appRequest)) throw new Error('You may not return this app request to the review phase.')
      },
      async () => {
        await appRequestReturnToReview(appRequest.internalId)
      },
      { action: 'Returned', description: 'Entire request to review phase' }
    )
  }

  async returnToOffer (appRequest: AppRequest) {
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayReturnToOffer(appRequest)) throw new Error('You may not reverse this offer.')
      },
      async () => {
        await appRequestReturnToOffer(appRequest.internalId)
      },
      { action: 'Returned', description: 'Request to applicant\'s offer acceptance phase' }
    )
  }

  async returnToApplicant (appRequest: AppRequest, dataVersion?: number) {
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayReturnToApplicant(appRequest)) throw new Error('You may not return this app request.')
      },
      async () => {
        await appRequestReturnToApplicant(appRequest.internalId, dataVersion)
      },
      { action: 'Returned', description: 'Request to applicant' }
    )
  }

  // take a request back from the applicant it was returned to
  async reclaim (appRequest: AppRequest, discardChanges?: boolean) {
    const activity: ActivityEntry[] = []
    let outcome: ReclaimOutcome | undefined
    let returnedAt: DateTime | undefined
    const response = await this.phaseChange(appRequest,
      async () => {
        if (!this.mayReclaim(appRequest)) throw new Error('You may not reclaim this app request.')
      },
      async response => {
        try {
          const reclaimed = await appRequestReclaim(appRequest.internalId, discardChanges)
          outcome = reclaimed.outcome
          returnedAt = DateTime.fromJSDate(reclaimed.returnedAt)
          const returned = returnedAt.toFormat('yyyy-MM-dd')
          const descriptions: Record<ReclaimOutcome, string> = {
            [ReclaimOutcome.SUBMIT_CURRENT]: 'Request from applicant, with the applicant\'s current answers',
            [ReclaimOutcome.RESTORE_UNCHANGED]: `Request from applicant, unchanged since it was returned ${returned}`,
            [ReclaimOutcome.REVERT_DISCARD]: `Request from applicant, reverted to the version returned ${returned}: applicant's changes discarded`
          }
          activity.push({ action: 'Reclaimed', description: descriptions[reclaimed.outcome] })
          await this.afterEnteringReview(appRequest, reclaimed.advanced, activity)
        } catch (err) {
          if (!(err instanceof ReclaimNeedsConfirmationError)) throw err
          // the screen that sent this did not know: the applicant saved after it loaded
          response.addMessage('The applicant has changed answers since this request was returned and it cannot be submitted as it stands. Reclaiming it would discard those changes, which has to be confirmed.', 'discardChanges', MutationMessageType.error)
        }
      },
      activity
    )
    if (response.hasErrors() || !outcome) return response
    response.reclaimOutcome = outcome
    response.applicantNotified = false
    try {
      const dataLossWarning = outcome === ReclaimOutcome.REVERT_DISCARD
        ? 'The changes you made after that date were incomplete, so they could not be kept. Your application has been restored to the version you previously submitted.'
        : ''
      const queued = await this.svc(MailService).sendmulti({ from: appConfig.emailConfig.from, userIds: [appRequest.userInternalId], templateKey: 'app_request_reclaimed', extra: { ...appConfig.emailConfig, returnedOn: returnedAt?.toFormat('DDDD'), dataLossWarning } })
      response.applicantNotified = queued > 0
    } catch (err) {
      console.error(err)
    }
    return response
  }

  async requestCorrections (appRequest: AppRequest) {
    if (!await this.mayRequestCorrections(appRequest)) throw new Error('You may not request corrections on this app request.')
    const response = new ValidatedAppRequestResponse()
    const released = await this.correctionSet(appRequest)
    await appRequestRequestCorrections(appRequest.internalId)
    await this.recordActivity(appRequest.internalId, correctionsRequestedActivity.action, { description: correctionsRequestedActivity.description })
    this.loaders.clear()
    response.appRequest = (await this.findById(appRequest.id))!
    try {
      const corrections = new Map<string, { title: string, reason: string }>()
      for (const prompt of released.filter(p => !rowNeedsReturn(p))) {
        if (!corrections.has(prompt.key)) corrections.set(prompt.key, { title: prompt.title, reason: (prompt.awaitingCorrection ? prompt.invalidatedReason : undefined) ?? 'Needs an answer.' })
      }
      await this.svc(MailService).sendmulti({ from: appConfig.emailConfig.from, userIds: [appRequest.userInternalId], templateKey: 'app_request_corrections', extra: { ...appConfig.emailConfig, corrections: Array.from(corrections.values()) } })
    } catch (err) {
      console.error(err)
    }
    return response
  }

  async acceptOffer (appRequest: AppRequest, dataVersion?: number) {
    const nextPhase = this.isNonBlockingWorkflowPeriod(appRequest.periodId)
      ? AppRequestPhase.WORKFLOW_NONBLOCKING
      : AppRequestPhase.COMPLETE

    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayAcceptOffer(appRequest)) throw new Error('You may not accept an offer on this app request.')
      },
      async () => {
        await acceptOffer(appRequest.internalId, nextPhase, dataVersion)
      },
      { action: 'Accepted', description: 'Offer' }
    )
  }

  async completeRequest (appRequest: AppRequest) {
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayCompleteRequest(appRequest)) throw new Error('You may not complete this app request.')
      },
      async () => {
        await appRequestComplete(appRequest.internalId)
      },
      { action: 'Completed', description: 'Request' }
    )
  }

  async returnToNonBlocking (appRequest: AppRequest) {
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayReturnToNonBlocking(appRequest)) throw new Error('You may not return this app request to non-blocking workflow.')
      },
      async () => {
        await appRequestReturnToNonBlocking(appRequest.internalId)
      },
      { action: 'Returned', description: 'Request to non-blocking workflow phase' }
    )
  }

  async close (appRequest: AppRequest) {
    if (!this.mayClose(appRequest)) throw new Error('You may not close this app request.')
    const response = new ValidatedAppRequestResponse()
    if (response.hasErrors()) return response
    await closeAppRequest(appRequest.internalId)
    await this.recordActivity(appRequest.internalId, 'Closed', { description: 'Request' })
    this.loaders.clear()
    response.appRequest = (await this.findById(appRequest.id))!
    try {
      await appConfig.hooks?.closeAppRequest?.(this.ctx, response.appRequest!)
    } catch (err) {
      console.error(err)
    }
    return response
  }

  async cancelRequest (appRequest: AppRequest, dataVersion?: number) {
    const withdrawn = appRequest.phase !== AppRequestPhase.STARTED
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayCancel(appRequest)) throw new Error('You may not cancel this app request.')
      },
      async () => {
        await cancelAppRequest(appRequest.internalId, dataVersion)
      },
      { action: withdrawn ? 'Withdrew' : 'Cancelled', description: 'Request' }
    )
  }

  async reopen (appRequest: AppRequest) {
    return await this.phaseChange(appRequest,
      async () => {
        if (!this.mayReopen(appRequest)) throw new Error('You may not reopen this app request.')
      },
      async () => {
        await reopenAppRequest(appRequest.internalId)
      },
      { action: 'Reopened', description: 'Request' }
    )
  }
}
