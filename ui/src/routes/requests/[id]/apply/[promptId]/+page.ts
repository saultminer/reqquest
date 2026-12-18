import { api, applyNavPrompts } from '$internal'
import { error, redirect } from '@sveltejs/kit'
import { resolve } from '$app/paths'
import type { PageLoad } from './$types'

export const load: PageLoad = async ({ params, depends, parent }) => {
  const { promptsById, prequalPrompts, postqualPrompts, applicationsForNav } = await parent()
  depends('request:apply')
  const basicPromptData = promptsById[params.promptId]
  if (!basicPromptData) throw error(404, 'Prompt not found')
  const navPrompts = applyNavPrompts({ prequalPrompts, postqualPrompts, applicationsForNav })
  if (!navPrompts.some(p => p.id === params.promptId)) {
    const shown = navPrompts.find(p => p.key === basicPromptData.key)
    throw redirect(303, resolve(shown ? `/requests/${params.id}/apply/${shown.id}` : `/requests/${params.id}/apply`))
  }
  const applicantPromptPromise = api.getApplicantPrompt(params.id, params.promptId)
  return { applicantPromptPromise, basicPromptData }
}
