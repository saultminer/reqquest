import { api, correctionItems } from '$internal'
import { error } from '@sveltejs/kit'
import { keyby } from 'txstate-utils'
import type { LayoutLoad } from './$types'

export const load: LayoutLoad = async ({ params, depends }) => {
  const { appRequest } = await api.getAppRequestForExport(params.id)
  // the same keys ApplicantPromptPage invalidates after a save
  depends('request:apply')
  depends('request:apply:nav')
  if (appRequest.phase !== 'SUBMITTED') throw error(404, 'There are no corrections to make at this time.')
  // once the last correction is saved the release closes and nothing is editable any more
  const corrections = appRequest.actions.viewCorrectionsUI ? correctionItems(appRequest.applications) : []
  return {
    corrections,
    correctionsById: keyby(corrections, 'id'),
    correctionsRequest: { id: appRequest.id, periodName: appRequest.period.name, requestedAt: appRequest.correctionsRequestedAt }
  }
}
