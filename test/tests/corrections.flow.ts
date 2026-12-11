import { expect } from './fixtures.js'
import type { Graphql } from './complex.flow.js'

/**
 * Helpers for the targeted-corrections specs: a reviewer releases invalidated answers to the applicant
 * while the request stays SUBMITTED, and the applicant may then save only what is in the correction set.
 */
export type CorrectionPrompt = { id: number, key: string, answered: boolean, invalidated: boolean, invalidatedReason: string | null, invalidatedByPromptKey: string | null, awaitingCorrection: boolean, correctionsCaused: { promptKey: string, reason: string | null, requiresReturn: boolean }[], actions: { update: boolean, confirmOnly: boolean } }
export type CorrectionOutstanding = { promptKey: string, title: string, state: 'NOT_CORRECTED' | 'UNANSWERED' | 'NEEDS_CONFIRMATION' | 'NEEDS_RETURN', reason: string | null, programsHeld: string[] }
export type CorrectionsState = {
  phase: string
  correctionsRequestedAt: string | null
  correctionsOutstanding: CorrectionOutstanding[]
  actions: { requestCorrections: boolean, viewCorrectionsUI: boolean, viewApplyUI: boolean }
  applicableActions: { requestCorrections: boolean }
  prompts: CorrectionPrompt[]
}
export type CorrectionImpact = { newPrompts: { promptKey: string }[], needsReturnPrompts: { promptKey: string }[], confirmPrompts: { promptKey: string }[], disqualifiedPrograms: { programKey: string, title: string }[] } | null

export const CONFIRM_REASON_START = 'Your correction made this question relevant again.'

export async function correctionsState (graphql: Graphql, appRequestId: number): Promise<CorrectionsState> {
  const response = await graphql<{ appRequests?: any[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) {
      appRequests(filter: { ids: $ids }) {
        phase correctionsRequestedAt
        correctionsOutstanding { promptKey title state reason programsHeld }
        actions { requestCorrections viewCorrectionsUI viewApplyUI }
        applicableActions { requestCorrections }
        applications { requirements { prompts { id key answered invalidated invalidatedReason invalidatedByPromptKey awaitingCorrection correctionsCaused { promptKey reason requiresReturn } actions { update confirmOnly } } } }
      }
    }
  `, { ids: [appRequestId] })
  if (!response.appRequests) throw new Error(`corrections state query failed: ${JSON.stringify(response.errors)}`)
  const [appRequest] = response.appRequests
  return { ...appRequest, prompts: appRequest.applications.flatMap((a: any) => a.requirements.flatMap((r: any) => r.prompts)) }
}

/** every row of a prompt key; a prompt shared by several requirements has one row for each */
export function rows (state: CorrectionsState, key: string) {
  const found = state.prompts.filter(p => p.key === key)
  expect(found.length, `${key} should be on the request`).toBeGreaterThan(0)
  return found
}

/** the row to save a prompt through: one the viewer may update when there is one */
export function row (state: CorrectionsState, key: string) {
  const found = rows(state, key)
  return found.find(p => p.actions.update) ?? found[0]
}

const savePromptMutation = `
  mutation ($promptId: ID!, $data: JsonData!, $validateOnly: Boolean, $overrideInvalidated: Boolean) {
    updatePrompt(promptId: $promptId, data: $data, validateOnly: $validateOnly, overrideInvalidated: $overrideInvalidated) {
      success messages { message arg }
      correctionImpact { newPrompts { promptKey } needsReturnPrompts { promptKey } confirmPrompts { promptKey } disqualifiedPrograms { programKey title } }
    }
  }
`
export async function savePrompt (graphql: Graphql, appRequestId: number, key: string, data: any, opts: { overrideInvalidated?: boolean } = {}) {
  const prompt = row(await correctionsState(graphql, appRequestId), key)
  const response = await graphql<any>(savePromptMutation, { promptId: prompt.id, data, validateOnly: false, overrideInvalidated: opts.overrideInvalidated ?? false })
  expect(response.errors, `${key}: ${JSON.stringify(response.errors)}`).toBeUndefined()
  expect(response.updatePrompt.success, `${key}: ${JSON.stringify(response.updatePrompt.messages)}`).toEqual(true)
}

/** a save the API accepts as a request but turns down with a message, rather than an authorization error */
export async function saveRejected (graphql: Graphql, appRequestId: number, key: string, data: any) {
  const prompt = row(await correctionsState(graphql, appRequestId), key)
  const response = await graphql<any>(savePromptMutation, { promptId: prompt.id, data, validateOnly: false })
  expect(response.errors, `${key}: ${JSON.stringify(response.errors)}`).toBeUndefined()
  expect(response.updatePrompt.success, `saving ${key} should have been turned down`).toEqual(false)
  return response.updatePrompt.messages.map((m: { message: string }) => m.message) as string[]
}

export async function saveRefused (graphql: Graphql, appRequestId: number, key: string, data: any) {
  const prompt = row(await correctionsState(graphql, appRequestId), key)
  const response = await graphql<any>(savePromptMutation, { promptId: prompt.id, data, validateOnly: false })
  expect(response.errors ?? [], `saving ${key} should have been refused`).not.toHaveLength(0)
}

/** what the API says saving `data` would change beyond the prompt itself, without saving it */
export async function previewImpact (graphql: Graphql, appRequestId: number, key: string, data: any): Promise<CorrectionImpact> {
  const prompt = row(await correctionsState(graphql, appRequestId), key)
  const response = await graphql<any>(savePromptMutation, { promptId: prompt.id, data, validateOnly: true })
  expect(response.errors, `${key}: ${JSON.stringify(response.errors)}`).toBeUndefined()
  return response.updatePrompt.correctionImpact
}

export type ActivityEntry = { id: string, action: string, description: string | null, user: { login: string } }
/**
 * The request's activity log, oldest first and optionally only the given actions. Ordered by id here because the
 * API orders by a whole-second timestamp, which cannot separate two entries written within the same second.
 * Empty for anyone who may not see the request as a reviewer.
 */
export async function activityLog (graphql: Graphql, appRequestId: number, actions?: string[]): Promise<ActivityEntry[]> {
  const response = await graphql<{ appRequestActivity?: ActivityEntry[], errors?: { message: string }[] }>(`
    query ($id: String!, $filters: AppRequestActivityFilters) {
      appRequestActivity(id: $id, filters: $filters) { id action description user { login } }
    }
  `, { id: String(appRequestId), filters: actions ? { actions } : undefined })
  if (!response.appRequestActivity) throw new Error(`activity query failed: ${JSON.stringify(response.errors)}`)
  return [...response.appRequestActivity].sort((a, b) => Number(a.id) - Number(b.id))
}
