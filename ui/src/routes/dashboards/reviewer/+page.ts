import { error, redirect } from '@sveltejs/kit'
import { countRecords, extractMergedFilters, extractPaginationParams } from '@txstate-mws/carbon-svelte'
import { toQuery } from 'txstate-utils'
import { api, splitStatusFilter } from '$internal'
import { enumAppRequestStatus, type AppRequestFilter } from '@reqquest/ui'
import type { PageLoad } from './$types'

export const _reviewPendingStatuses = [enumAppRequestStatus.PREAPPROVAL, enumAppRequestStatus.APPROVAL]
export const _inReviewStatuses = [enumAppRequestStatus.REVIEW_IN_PROGRESS]
export const _reviewCompleteStatuses = [enumAppRequestStatus.REVIEW_COMPLETE, enumAppRequestStatus.ACCEPTANCE, enumAppRequestStatus.READY_TO_ACCEPT, enumAppRequestStatus.ACCEPTED, enumAppRequestStatus.NOT_ACCEPTED, enumAppRequestStatus.APPROVED, enumAppRequestStatus.NOT_APPROVED]
/** Everything in review: the union of the three status tabs. The fourth tab, Returned to applicant, is not a status. */
export const _reviewerDashboardStatuses = [..._reviewPendingStatuses, ..._inReviewStatuses, ..._reviewCompleteStatuses]
export const _defaultReviewerDashboardFilters = { t: { status: _reviewPendingStatuses } }

export const load: PageLoad = async ({ url, parent }) => {
  const { access } = await parent()
  // access is missing only when the layout failed; it renders layoutError in place of the page, so don't mask it
  if (!access) return {} as never
  if (!access.viewReviewerInterface) throw error(403)
  if (!url.search) redirect(302, '?' + toQuery(_defaultReviewerDashboardFilters))
  const { page, pagesize } = extractPaginationParams(url)
  // `t` only appears when the tab param is not an object; it is never a filter. Nor is onlySelectedPrograms, a display choice
  const { status, closed: closedOnly, returnedToApplicant, onlySelectedPrograms, t: _t, ...rest } = extractMergedFilters(url)
  // open requests by default; closed ones only when the Filter pop-out's "Closed or Cancelled only" is checked
  const closed = closedOnly === true
  const returned = returnedToApplicant === true
  const merged: AppRequestFilter = { ...rest, status: splitStatusFilter(status).status, closed, ...(returned ? { returnedToApplicant: true } : {}) }
  // search or anything from the Filter pop-out other than the open/closed choice, which the base tab counts already follow
  const hasExtraFilters = countRecords(rest) > 0
  const filteredCount = async (tab: AppRequestFilter) => hasExtraFilters ? await api.getApplicationCount({ ...rest, closed, ...tab }) : undefined
  const returnedTab: AppRequestFilter = { returnedToApplicant: true }
  const shownApplications = onlySelectedPrograms === false ? undefined : { programKeys: merged.programKeys, statuses: merged.applicationStatuses }

  const [{ appRequests, pageInfo, appRequestIndexes }, pending, inReview, complete, returnedCount, filteredPending, filteredInReview, filteredComplete, filteredReturned, applicantCounts, avgDecisionSeconds, programs, periods] = await Promise.all([
    api.getReviewerDashboardRequests(merged, {
      page,
      perPage: pagesize ?? 25
    }, shownApplications),
    // counts and tiles follow the same open/closed choice as the list, so they describe what it can show
    api.getApplicationCount({ closed, status: _reviewPendingStatuses }),
    api.getApplicationCount({ closed, status: _inReviewStatuses }),
    api.getApplicationCount({ closed, status: _reviewCompleteStatuses }),
    api.getApplicationCount({ closed, ...returnedTab }),
    // with extra filters active each tab also shows how many of its requests match them ("y of x")
    filteredCount({ status: _reviewPendingStatuses }),
    filteredCount({ status: _inReviewStatuses }),
    filteredCount({ status: _reviewCompleteStatuses }),
    filteredCount(returnedTab),
    api.getAppRequestApplicantCounts({ closed, status: _reviewerDashboardStatuses }),
    access.viewMetrics ? api.getReviewDecisionTiming() : Promise.resolve(null),
    api.getPrograms(),
    api.getPeriodList()
  ])

  return { appRequests, totalItems: pageInfo.appRequests!.totalItems ?? appRequests.length, filters: merged, appRequestIndexes, tabCounts: { pending, inReview, complete, returned: returnedCount }, filteredTabCounts: hasExtraFilters ? { pending: filteredPending, inReview: filteredInReview, complete: filteredComplete, returned: filteredReturned } : undefined, applicantCounts, avgDecisionSeconds, viewMetrics: !!access?.viewMetrics, programs, periods }
}
