import { api } from '$internal'
import { redirect } from '@sveltejs/kit'
import { resolve } from '$app/paths'
import type { PageLoad } from './$types'

export const load: PageLoad = async ({ params, depends, parent }) => {
  const { correctionsById } = await parent()
  depends('request:apply')
  const correction = correctionsById[params.promptId]
  // already saved, or never part of the release so list says what is left
  if (!correction) throw redirect(303, resolve(`/requests/${params.id}/corrections`))
  const applicantPromptPromise = api.getApplicantPrompt(params.id, params.promptId)
  return { applicantPromptPromise, correction }
}
