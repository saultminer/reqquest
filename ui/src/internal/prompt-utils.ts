import { uiRegistry } from '$local'
import { reviewerRequirementTypes, type PromptDataLegion, type ReviewData } from '$internal'
import { enumApplicationStatus, enumPromptVisibility, enumRequirementStatus, enumRequirementType, type ApplicationStatus, type PromptDefinition, type PromptVisibility, type RequirementStatus, type RequirementType } from '@reqquest/ui'

export type CoalescedAppRequest = ReturnType<typeof coalesceAppRequestPrompts>

export const getInlineReviewerEditPrompts = (appRequest: ReviewData) => {
  const prompts = appRequest?.applications.flatMap(application => application.requirements.filter(
    req => reviewerRequirementTypes.has(req.type))).flatMap(req => req.prompts.filter(prompt => {      
      const def = uiRegistry.getPrompt(prompt.key)
      return isInlineReviewerEditPrompt(def, req.type, prompt)
    }))    
  return prompts
}

export const isInlineReviewerEditPrompt = (def?: PromptDefinition, type?: RequirementType, prompt?: CoalescedAppRequest['applications'][0]['requirements'][0]['prompts'][0]): boolean => {
  const isReviewerQuestion = type && reviewerRequirementTypes.has(type) && !def?.automation
  return !!(def != null && isReviewerQuestion && prompt?.actions.update && def.formMode !== 'full' && !(prompt.invalidated && prompt.answered))
}

type ReviewPrompt = CoalescedAppRequest['applications'][0]['requirements'][0]['prompts'][0]

export const isDisplayablePrompt = (prompt: Pick<ReviewPrompt, 'optOut' | 'noDisplay'>) => !prompt.optOut && !prompt.noDisplay
export const hasDisplayablePrompts = (requirement: { prompts: Pick<ReviewPrompt, 'optOut' | 'noDisplay'>[] }) => requirement.prompts.some(isDisplayablePrompt)
export const coalesceAppRequestPrompts =(appRequest: NonNullable<ReviewData>, prompts?: PromptDataLegion) => {
  const coalescedApplications = appRequest.applications.map(application => ({
    ...application,
    requirements: application.requirements.map(requirement => ({
      ...requirement,
      prompts: requirement.prompts.map(reqPrompt => {
        const updatedPrompt = prompts?.find(prompt => prompt.id === reqPrompt.id)
        return { ...reqPrompt, ...updatedPrompt}
      })
    }))
  }))
  return {
    ...appRequest,
    applications: coalescedApplications ?? []
  }
} 
type BlockerPrompt = { id: string, key: string, title: string, answered: boolean, optOut: boolean, noDisplay: boolean, visibility: PromptVisibility, moot?: boolean | null }
type BlockerApplication = { programKey: string, title: string, status?: ApplicationStatus | null, requirements: { type: RequirementType, status: RequirementStatus, blame?: string[] | null, prompts: BlockerPrompt[] }[] }
export interface SharedPromptBlockerGroup {
  /** absent when no program in the loaded data shows the question: the viewer may not open that program, or it is not on this request */
  programKey?: string
  programTitle?: string
  /** the named program is out of the running and is named only because no program still in play shows the question */
  ineligible?: boolean
  questions: { key: string, title: string, promptId?: string }[]
}


// The questions holding application back that cannot be answered on its own reviewer page
export function sharedPromptBlockers (applications: BlockerApplication[], application: BlockerApplication): SharedPromptBlockerGroup[] {
  const shownHere = new Set(application.requirements.flatMap(r => r.prompts.filter(isDisplayablePrompt).map(p => p.key)))
  const waitingOn = new Map<string, BlockerPrompt>()
  let disqualified = false
  for (const requirement of application.requirements) {
    // mirrors `promptsAreMoot` in the API's evaluation: once the application is disqualified, a later pending requirement holds nothing
    const moot = disqualified && requirement.type !== enumRequirementType.WORKFLOW
    if (requirement.status === enumRequirementStatus.DISQUALIFYING) disqualified = true
    if (moot || requirement.status !== enumRequirementStatus.PENDING) continue
    // a requirement that names what it is waiting on is taken at its word, which leaves out a `gate: false` prompt it does not need yet
    const blamed = requirement.blame?.length ? new Set(requirement.blame) : undefined
    for (const prompt of requirement.prompts) {
      if (!prompt.noDisplay || prompt.answered || shownHere.has(prompt.key) || waitingOn.has(prompt.key)) continue
      if (blamed && !blamed.has(prompt.key)) continue
      waitingOn.set(prompt.key, prompt)
    }
  }
  if (!waitingOn.size) return []

  // A program that is still in play comes first: an ineligible program's copy of the question is moot there, and evaluation does not
  // count it as the request's first appearance, so going by visibility alone would name it ahead of an eligible program that shows the
  // same question. Within each, the first appearance on the request is the row every program shares, so prefer sending the reviewer there.
  const preference = [enumPromptVisibility.AVAILABLE, enumPromptVisibility.REQUEST_DUPE] as PromptVisibility[]
  type Home = { application: BlockerApplication, prompt: BlockerPrompt }
  const inPlay = (home: Home) => home.application.status !== enumApplicationStatus.INELIGIBLE && !home.prompt.moot
  const pick = (homes: Home[]) => preference.map(visibility => homes.find(h => h.prompt.visibility === visibility)).find(h => h != null) ?? homes[0]
  const groups = new Map<string, SharedPromptBlockerGroup>()
  const homeless: SharedPromptBlockerGroup = { questions: [] }
  for (const [key, hidden] of waitingOn) {
    const homes: Home[] = applications.filter(a => a.programKey !== application.programKey).flatMap(a =>
      a.requirements.flatMap(r => r.prompts.filter(p => p.key === key && isDisplayablePrompt(p)).map(prompt => ({ application: a, prompt }))))
    // only when no program in play shows it does an ineligible one get named: its row can still be answered, and it is the only place to do so
    const home = pick(homes.filter(inPlay)) ?? pick(homes)
    if (!home) {
      homeless.questions.push({ key, title: hidden.title })
      continue
    }
    if (!groups.has(home.application.programKey)) groups.set(home.application.programKey, { programKey: home.application.programKey, programTitle: home.application.title, ineligible: !inPlay(home), questions: [] })
    groups.get(home.application.programKey)!.questions.push({ key, title: home.prompt.title, promptId: home.prompt.id })
  }
  return [...groups.values(), ...(homeless.questions.length ? [homeless] : [])]
}
