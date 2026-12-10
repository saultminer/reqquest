import { extractMergedFilters, extractPaginationParams } from '@txstate-mws/carbon-svelte'
import { api, splitStatusFilter } from '$internal'
import type { AppRequestFilter } from '@reqquest/ui'
import type { PageLoad } from './$types'
import { error } from '@sveltejs/kit'

export const _defaultRequestListFilters = {}

export const load: PageLoad = async ({ url, parent }) => {
  const { access } = await parent()
  // access is missing only when the layout failed; it renders layoutError in place of the page, so don't mask it
  if (!access) return {} as never
  if (!access.viewAppRequestList) throw error(403)
  const { page, pagesize } = extractPaginationParams(url)
  const { status, ...rest } = extractMergedFilters(url)
  // a boolean does not survive the URL as one, and the API will not take the string
  const filters: Omit<AppRequestFilter, 'indexes'> = { ...rest, ...splitStatusFilter(status), ...(rest.correctionsRequested == null ? {} : { correctionsRequested: String(rest.correctionsRequested) === 'true' }) }
  const [response, allPeriods, programs] = await Promise.all([
    api.getAppRequests(filters, { page, perPage: pagesize }),
    api.getPeriodList(),
    api.getPrograms()
  ])
  const openPeriods = allPeriods.filter(p => p.actions.createAppRequest)
  return { ...response, allPeriods, openPeriods, filters, programs }
}
