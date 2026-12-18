import { enumIneligiblePhases, enumRequirementStatus, type ApplicationPhase, type IneligiblePhases, type UIRegistry } from '@reqquest/ui'

/**
 * True when this application is ineligible because of an applicant requirement (PREQUAL, QUALIFICATION
 * or POSTQUAL). This looks at the type of the failing requirement, not at when it failed - a reviewer
 * changing an applicant answer after submission also makes this true. For "was it ineligible before
 * submission" use the API's `hiddenIneligiblePreSubmit` instead.
 *
 * These are the applications that land in the "Ineligible benefits" panel on
 * the applicant screens, and the ones whose program `eligibilityDescription` should be shown.
 * Anywhere that cares about membership in that panel should go through this function so the
 * panel and the extra messaging can't drift out of sync.
 */
export function isIneligibleByApplicantRequirement (application: { ineligiblePhase?: IneligiblePhases | null }) {
  return application.ineligiblePhase === enumIneligiblePhases.PREQUAL || application.ineligiblePhase === enumIneligiblePhases.QUALIFICATION
}


const selfClosingCompletePhases = new Set<ApplicationPhase>(['REVIEW_COMPLETE', 'ACCEPTANCE', 'READY_TO_ACCEPT', 'COMPLETE'])

export function isProgramComplete (application: { phase: ApplicationPhase, completesAfterNonBlocking: boolean }) {
  return application.completesAfterNonBlocking
    ? application.phase === 'COMPLETE'
    : selfClosingCompletePhases.has(application.phase)
}

export type ProgramCompletionState = 'notready' | 'ready' | 'complete'

export function programCompletionText (title: string, state: ProgramCompletionState, requiredCount: number, hasOtherExplanation: boolean) {
  const allAnswered = 'All required questions have been answered for this program.'
  switch (state) {
    case 'complete':
      return { heading: `${title} is complete`, detail: allAnswered }
    case 'ready':
      return { heading: `${title} is ready to complete`, detail: allAnswered }
    default: {
      const heading = `${title} is not ready to complete`
      if (requiredCount === 1) return { heading, detail: 'Resolve 1 required question in this program.' }
      if (requiredCount > 1) return { heading, detail: `Resolve ${requiredCount} required questions in this program.` }
      // the shared questions or applicant corrections listed beside it say what is outstanding
      if (hasOtherExplanation) return { heading, detail: '' }
      return { heading, detail: 'Finish the remaining steps for this program.' }
    }
  }
}

function joinNames (names: string[]) {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? ''
}

export function reverseBlockerText (programTitle: string, names: string[], hidden: boolean, fromCompletionPanel = false) {
  // the "Complete program tasks" panel calls the program complete, the review sections call it review complete
  const kept = fromCompletionPanel ? 'complete' : 'review complete'
  const quoted = names.map(name => `"${name}"`)
  if (hidden) quoted.push(quoted.length ? 'a program you do not have access to' : 'another program, which you do not have access to')
  const blockers = joinNames(quoted)
  const several = quoted.length > 1
  return {
    blockers,
    confirmTitle: `"${programTitle}" cannot be edited yet`,
    keepText: fromCompletionPanel ? 'Keep program complete' : 'Keep review complete',
    kept,
    confirmBody: `These questions are also used by ${blockers}, which ${several ? 'are' : 'is'} review complete, so they stay locked until ${several ? 'those programs are' : 'that program is'} reopened. ` +
      `You can keep "${programTitle}" ${kept}, or have it return to 'In review' on its own as soon as ${several ? 'they are' : 'it is'} reopened. The applicant is not notified either way.`,
    pending: `Edit pending. This program returns to 'In review' when ${blockers} ${several ? 'are' : 'is'} reopened.`
  }
}

export function programCorrectionsText (outstanding: { state: string }[], released: boolean) {
  const count = outstanding.length
  if (!count) return ''
  const one = count === 1
  if (released) return `Waiting on the applicant to correct ${count} ${one ? 'answer' : 'answers'}.`
  const needs = `${count} ${one ? 'answer needs' : 'answers need'} correction by the applicant`
  if (outstanding.some(item => item.state === 'NEEDS_RETURN')) return `${needs}. Return the request to the applicant to have ${one ? 'it' : 'them'} changed.`
  return `${needs}, who has not been asked yet.`
}

 // Return the appRequests with any application that is ineligible because of an applicant requirement stripped out of each one. See `isIneligibleByApplicantRequirement`.
export function excludeApplicantRequirementIneligibleApps<T extends { applications: { ineligiblePhase?: IneligiblePhases | null }[] }> (appRequests: T[]): T[] {
  return appRequests.map(ar => ({
    ...ar,
    applications: ar.applications.filter(app => !isIneligibleByApplicantRequirement(app))
  }))
}

export function isHiddenFromApplicant (application: { hiddenIneligiblePreSubmit?: boolean | null, requirements?: { status: string, prompts: { optOut?: boolean | null }[] }[] }) {
  if (!application.hiddenIneligiblePreSubmit) return false
  const optedOut = application.requirements?.some(r => r.status === enumRequirementStatus.DISQUALIFYING && r.prompts.some(p => p.optOut))
  return !optedOut
}

export const DEFAULT_APPLICANT_NO_PROGRAMS_MESSAGE = 'Based on your responses, you don\'t currently qualify for any available benefits. If you believe this is incorrect, review your answers.'

export function exportTitle (appRequest: { id: string, period?: { name: string } }, uiRegistry: UIRegistry, includeRequestNumber: boolean, applicantName?: string) {
  const requestNumber = includeRequestNumber ? String(appRequest.id).slice(0, 6).toUpperCase() : undefined
  const title = [appRequest.period?.name, uiRegistry.getWord('appRequest').toLowerCase(), requestNumber].filter(Boolean).join(' ')
  return applicantName ? `${applicantName}, ${title}` : title
}
