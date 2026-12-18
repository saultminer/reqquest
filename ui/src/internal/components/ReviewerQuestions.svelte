<script lang="ts">
  import { Form } from '@txstate-mws/svelte-forms'
  import MachineLearning from 'carbon-icons-svelte/lib/MachineLearning.svelte'
  import WarningFilled from 'carbon-icons-svelte/lib/WarningFilled.svelte'
  import Edit from 'carbon-icons-svelte/lib/Edit.svelte'
  import SidePanelOpenFilled from 'carbon-icons-svelte/lib/SidePanelOpenFilled.svelte'
  import { enumPromptVisibility, enumRequirementStatus, enumRequirementType, PromptIndicators, statusReasonsToFeedback, statusReasonsToFieldFeedback, phaseChangeSuccessMessage, type PhaseChangeMutations, type StatusReason } from '@reqquest/ui'
  import { sharedPromptBlockers, programCorrectionsText, reverseBlockerText, correctionReturnSummary, isInlineReviewerEditPrompt, isDisplayablePrompt, hasDisplayablePrompts, RenderDisplayComponent, applicantRequirementTypes, reviewerRequirementTypes, isProgramComplete, api, getApplicationStatusInfo, PromptSaveQueue, type BasicRequestData } from '$internal'
  import { confirmationStore, FormInlineNotification, Panel, PanelFormDialog, TagSet, UISHELL_STICKY_CONTEXT, type UIShellStickyStore } from '@txstate-mws/carbon-svelte'
  import { InlineNotification, Select, SelectItem, Tooltip } from 'carbon-components-svelte'
  import { uiRegistry } from '$local';
  import { Button } from 'carbon-components-svelte'
  import type { PageData } from '../../routes/requests/[id]/approve/[programKey]/$types'
  import { afterNavigate, invalidate, invalidateAll } from '$app/navigation'
  import { resolve } from '$app/paths'
  import { getContext, tick } from 'svelte'
  import { writable } from 'svelte/store'
  import Review from "carbon-icons-svelte/lib/Review.svelte";
  import DelayedSkeleton from '$internal/components/DelayedSkeleton.svelte';
  import WarningIconYellow from './WarningIconYellow.svelte';
  import MissingDefinitionNotification from './MissingDefinitionNotification.svelte';
  import ProgramCompletionPanel from './ProgramCompletionPanel.svelte';
  import ReviewerTasksOutline from './ReviewerTasksOutline.svelte';
  import CorrectionsOutstandingNotice from './CorrectionsOutstandingNotice.svelte';
  import { toasts } from '@txstate-mws/svelte-components';
  import { randomid } from 'txstate-utils'

  type ApplicationRequirement = (typeof appRequest)['applications'][number]['requirements'][number]

  export let sections: { key: string, title: string, requirements: ApplicationRequirement[] }[]
  /** the blocking stage panel that gets the "Mark complete" button once the application is ready for workflow; never a non-blocking stage, and undefined leaves the button on the last review panel */
  export let lastStageKey: string | undefined = undefined
  export let promptIndicator: Record<string, any>
  export let promptStatusReasons: Record<string, StatusReason[]> = {}
  let liveStatusReasons: Record<string, StatusReason[]> = {}
  $: resetLiveStatusReasons(promptStatusReasons)
  $: currentStatusReasons = { ...promptStatusReasons, ...liveStatusReasons }
  export let loading = false
  export let appRequest: PageData['appRequest']
  export let application: PageData['appRequest']['applications'][0]
  export let basicRequestData: BasicRequestData
  $: waitingOnApplicant = new Set((basicRequestData?.correctionsOutstanding ?? []).map(c => c.promptKey))

  type PromptExtraData = Awaited<ReturnType<typeof api.getPromptData>>
  type Prompt = PageData['appRequest']['applications'][0]['requirements'][0]['prompts'][0]
  type PromptWithExtra = Prompt & PromptExtraData & { allowSaveWithoutChanges?: boolean }
  let editingPromptWithData: PromptWithExtra | undefined = undefined
  let promptBeingEdited: Prompt | undefined = undefined
  let editingViaReviewDialog = false
  let showPromptDialog = false
  let fetchingEditPrompt = false

  // every save on this screen writes the same appRequest row, so they all run in sequence through one
  // queue that threads the row's dataVersion from each save into the next
  let saveQueue = new PromptSaveQueue()
  let saveQueueAppRequestId: string | undefined
  $: {
    if (saveQueueAppRequestId !== appRequest.id) {
      saveQueueAppRequestId = appRequest.id
      saveQueue = new PromptSaveQueue()
    }
    saveQueue.adopt(appRequest.dataVersion)
  }

  function editPrompt (prompt: Prompt, allowSaveWithoutChanges: boolean = false, viaReviewDialog: boolean = false) {
    return async () => {
      if (fetchingEditPrompt) return
      promptBeingEdited = prompt
      editingViaReviewDialog = viaReviewDialog
      fetchingEditPrompt = true
      showPromptDialog = true
      try {
        // empty the save queue before fetching, so the version we pin to the modal includes everything
        // this session has typed inline.
        await saveQueue.drain()
        const extra = await api.getPromptData(appRequest.id, prompt.id)
        editingPromptWithData = { ...prompt, ...extra, allowSaveWithoutChanges }
      } finally {
        fetchingEditPrompt = false
      }
    }
  }
  // Diff issue, but needed because a bare document.querySelector('.tcbs-dialog') grabs the first
  // dialog in document order, and the page keeps note form and the notes list permanently mounted.
  // so need to be specific
  const editDialogFormId = randomid()
  function editDialogElement () {
    return document.getElementById(editDialogFormId)?.closest('.tcbs-dialog') ?? undefined
  }
  function hideEditModalPrompt () { // keep the dialog in the DOM so on:saved fires, but remove from view
    if (!showPromptDialog) return
    editDialogElement()?.classList.add('invisible')
  }
  function showEditModalPrompt () {
    editDialogElement()?.classList.remove('invisible')
  }

  function closePromptDialog () {
    fetchingEditPrompt = false
    showPromptDialog = false
    editingPromptWithData = undefined
    promptBeingEdited = undefined
    editingViaReviewDialog = false
  }
  function resetLiveStatusReasons (..._: any[]) {
    liveStatusReasons = {}
  }

  // svelte-forms only shows a field's messages once the field is "dirty". The modal dirties its whole form
  // on preload, but an autoSave form takes its preload for a possibly unfinished draft and dirties only up
  // to the last field holding a non-default value - and `false` or empty counts as default, so a saved "No"
  // looks untouched and its message would show while editing but vanish on reload. These flags only gate
  // display: setting them neither changes the form's data nor schedules a validation or a save.
  function withFieldFeedback<M> (prompt: { id: string, key: string, answered?: boolean }, messages: M[], reasons: StatusReason[] | undefined, inline = false) {
    if (reasons) liveStatusReasons = { ...liveStatusReasons, [prompt.key]: reasons }
    const fieldFeedback = statusReasonsToFieldFeedback(reasons)
    const store = inline ? saveQueue.stores[prompt.id] : undefined
    if (store) {
      // an answered prompt is a finished answer, not a draft, so it shows everything like the modal does
      if (prompt.answered) store.dirtyForm = true
      // a requirement that wrote a message for a field means it to be seen, reached or not. Not
      // dirtyField(), which would also dirty every field ahead of this one
      for (const message of fieldFeedback) if (message.path) store.dirtyFields.add(message.path)
    }
    return [...messages, ...fieldFeedback]
  }

  function onPromptSubmit (prompt: any, modal = false) {
    return async (data: any) => {
      if (modal) { loading = true; hideEditModalPrompt() }
      try {
        // the modal is editing the data it fetched when it opened, so it saves against that version;
        // inline forms carry whatever version the queue is holding when their turn comes up
        const pinnedVersion = modal ? prompt.dataVersion : undefined
        const response = await saveQueue.save(async dataVersion => {
          return (!prompt.allowSaveWithoutChanges)
            ? await api.updatePrompt(prompt.id, data, false, dataVersion)
            : await api.updatePrompt(prompt.id, data, false, dataVersion, true) // triggers from review corrections edit selection, allow saving without changes to handle invalidate prompts that require no changes
        }, pinnedVersion)
        if (modal && !response.success) { loading = false; showEditModalPrompt() }
        // prev resp.data was replacing the store's data with a wrongly-shaped object and
        // re-baselines beforeUserChanges to it. Reduce to this prompt's slice like ApplicantPromptPage.onSubmit
        return { ...response, messages: withFieldFeedback(prompt, response.messages, response.statusReasons, !modal), data: response.data?.[prompt.key] }
      } catch (e) {
        if (modal) { loading = false; showEditModalPrompt() }
        throw e
      }
    }
  }

  function onPromptValidate (prompt: any, modal = false) {
    return async (data: any) => {
      const response = await api.updatePrompt(prompt.id, data, true, prompt.dataVersion)
      return withFieldFeedback(prompt, response.messages, response.statusReasons, !modal)
    }
  }

  let knownStatusLabels = new Map<string, string>()
  let knownStatusAppRequestId: string | undefined
  // prompt-save refreshes in flight. A counter because inline autosaves can overlap.
  let announceStatusChanges = 0
  $: trackStatusLabels(basicRequestData, appRequest.id)
  function trackStatusLabels (requestData: BasicRequestData | undefined, appRequestId: string) {
    if (!requestData) return
    const sameRequest = knownStatusAppRequestId === appRequestId
    const labels = new Map<string, string>()
    for (const app of requestData.applications) {
      const label = getApplicationStatusInfo(app.status, requestData.phase, requestData.closedAt)[0].label
      labels.set(app.id, label)
      const previous = knownStatusLabels.get(app.id)
      if (sameRequest && announceStatusChanges > 0 && previous != null && previous !== label) {
        toasts.add({ type: 'info', title: app.navTitle, message: `Program updated. Status changed from ${previous} to ${label}` })
      }
    }
    knownStatusLabels = labels
    knownStatusAppRequestId = appRequestId
  }

  // A reviewer deciding that an answer they sent back does, or does not, still have to be corrected. Fires as soon as the
  // dropdown changes; the refresh then redraws the notice, the top-of-page notice and the "Complete program tasks" panel.
  let savingCorrectionRequired = false
  // the Required / Not required choice reads as underlined text until it is clicked, and only then becomes a dropdown
  const CORRECTION_REQUIRED_HINT = 'Make correction required or not'
  let editingCorrectionRequired: string | undefined
  function focusCorrectionSelect (node: HTMLElement) {
    node.querySelector('select')?.focus()
  }
  type CorrectionRequirement = 'REQUIRED' | 'NOT_REQUIRED' | 'NEVER_RECEIVED'
  const CORRECTION_REQUIREMENTS: CorrectionRequirement[] = ['REQUIRED', 'NOT_REQUIRED', 'NEVER_RECEIVED']
  const CORRECTION_REQUIREMENT_LABELS: Record<CorrectionRequirement, string> = { REQUIRED: 'Required', NOT_REQUIRED: 'Not required', NEVER_RECEIVED: 'Never received' }
  async function setCorrectionRequirement (promptKey: string, requirement: CorrectionRequirement) {
    savingCorrectionRequired = true
    try {
      const response = await api.setCorrectionRequirement(appRequest.id, promptKey, requirement)
      if (!response.success) {
        toasts.add({ type: 'error', title: 'Action Failed', message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.' })
      }
    } catch (err: any) {
      toasts.add({ type: 'error', title: 'Action Failed', message: err?.message ?? 'An unknown error occurred.' })
    } finally {
      // also after a failure, so the dropdown goes back to what is on file
      await refreshReviewData()
      savingCorrectionRequired = false
    }
  }

  async function refreshReviewData () {
    announceStatusChanges++
    try {
      // Scoped instead of invalidateAll()
      await Promise.all([invalidate('request:approve'), invalidate('request:id')])
      await tick()
    } finally {
      announceStatusChanges--
    }
  }

    async function appRequestPhaseChange (action: PhaseChangeMutations) {
    const response = await api.appRequestPhaseChange(appRequest.id, action)
    await invalidateAll()
    loading = false
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: 'Action Failed',
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      toasts.add({
        type: 'success',
        message: phaseChangeSuccessMessage(action, uiRegistry.getWord('appRequest'))
      })
    }
    await invalidateAll()
  }

  async function confirmReleaseReview () {
    const appRequestWord = uiRegistry.getWord('appRequest').toLowerCase()
    const lines = [`This moves the program from 'In review' to 'Review complete'. The applicant will be emailed, and their dashboard card will show the result of this review.`]
    if (completesRequestReview) lines.push(`This is the last program in review, so the ${appRequestWord} review will be completed as well.`)
    return await confirmationStore.confirm(lines.join(' '), { title: `Complete review of "${application.title}"?`, yesText: 'Complete and notify applicant', noText: 'Cancel' })
  }

  // the request completes with its last program
  async function confirmFinalizeRequest () {
    const appRequestWord = uiRegistry.getWord('appRequest').toLowerCase()
    return await confirmationStore.confirm(
      `This is the last program, so completing it finalizes the ${appRequestWord}. Its program tasks are then locked; use 'Reopen program tasks' in the Actions menu to edit them again.`,
      { title: `Complete "${application.title}" and finalize the ${appRequestWord}?`, yesText: 'Complete and finalize', noText: 'Cancel' }
    )
  }

  async function advanceWorkflow () {
    if (finalToReviewComplete && !await confirmReleaseReview()) return
    loading = true
    const response = await api.advanceWorkflow(application.id)
    await invalidateAll()
    if (basicRequestData?.actions.completeReview) return await appRequestPhaseChange('completeReview')
    loading = false
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: 'Could not advance application',
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      toasts.add({
        type: 'success',
        message: 'Application advanced.'
      })
    }
  }

  $: reverseBlocked = application.reverseBlockedBy.length > 0 || application.reverseHiddenBlockers
  $: reverseBlockerWording = reverseBlockerText(application.title, application.reverseBlockedBy.map(blocker => blocker.title), application.reverseHiddenBlockers, finalReverse)
  $: reversePendingLinks = application.reverseBlockedBy.map(blocker => ({ title: blocker.title, href: resolve(`/requests/${appRequest.id}/approve/${blocker.programKey}`) }))

  async function setReversePending (pending: boolean) {
    loading = true
    const response = await api.setReversePending(application.id, pending)
    await invalidateAll()
    loading = false
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: pending ? 'Could not request the edit' : 'Could not cancel the edit request',
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      toasts.add({
        type: 'success',
        message: pending
          ? `"${application.title}" stays ${reverseBlockerWording.kept} and returns to 'In review' when ${reverseBlockerWording.blockers} ${application.reverseBlockedBy.length + (application.reverseHiddenBlockers ? 1 : 0) > 1 ? 'are' : 'is'} reopened.`
          : `Edit request cancelled. "${application.title}" stays ${reverseBlockerWording.kept}.`
      })
    }
  }

  async function reverseWorkflow () {
    if (application.reversePending) return await setReversePending(false)
    if (reverseBlocked) {
      const wait = await confirmationStore.confirm(reverseBlockerWording.confirmBody, { title: reverseBlockerWording.confirmTitle, yesText: 'Reopen when available', noText: reverseBlockerWording.keepText })
      if (wait) await setReversePending(true)
      return
    }
    // programs that were only waiting for this one go back to review with it
    const waiting = appRequest.applications.filter(a => a.id !== application.id && a.reversePending)
    loading = true
    const response = await api.reverseWorkflow(application.id)
    await invalidateAll()
    loading = false
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: 'Could not reverse application workflow',
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      const reopened = waiting.filter(before => appRequest.applications.some(a => a.id === before.id && !a.reversePending && a.phase !== before.phase))
      toasts.add({
        type: 'success',
        message: 'Application workflow reversed.' + reopened.map(a => ` "${a.title}" also returned to 'In review', as requested.`).join('')
      })
    }
  }

  // marking a program complete locks its non-blocking answers, reopening unlocks them. Neither touches the request itself,
  // which waits for its own Complete action, so unlike advanceWorkflow nothing is chained on afterwards.
  async function setProgramComplete (complete: boolean) {
    // read before the mutation: the reload changes what it is derived from
    const finalized = complete && finalizesRequest
    loading = true
    const response = complete ? await api.completeApplication(application.id) : await api.reopenApplication(application.id)
    await invalidateAll()
    loading = false
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: complete ? 'Could not complete program' : 'Could not reopen program',
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      toasts.add({
        type: 'success',
        message: finalized ? `Program completed. ${uiRegistry.getWord('appRequest')} finalized.` : complete ? 'Program completed.' : 'Program reopened for editing.'
      })
    }
  }

  // the reviewer questions a section counts: one per prompt, automations left out
  function reviewerQuestions (section: { requirements: ApplicationRequirement[] }) {
    const questions = new Map<string, ApplicationRequirement['prompts'][number]>()
    for (const requirement of section.requirements) {
      if (!reviewerRequirementTypes.has(requirement.type)) continue
      for (const prompt of requirement.prompts.filter(isDisplayablePrompt)) {
        if (!uiRegistry.getPrompt(prompt.key)?.automation) questions.set(prompt.id, prompt)
      }
    }
    return [...questions.values()]
  }
  // answered/total reviewer questions in a section
  function reviewerQuestionTally (section: { requirements: ApplicationRequirement[] }) {
    const questions = reviewerQuestions(section)
    return { answered: questions.filter(p => p.answered && !p.invalidated).length, total: questions.length }
  }
  $: reviewerQuestionTallies = Object.fromEntries(sections.map(section => [section.key, reviewerQuestionTally(section)]))
  function reviewerRequiredTally (section: { requirements: ApplicationRequirement[] }, indicators: typeof promptIndicator) {
    const questions = reviewerQuestions(section)
    const answered = questions.filter(p => p.answered && !p.invalidated).length
    const outstanding = questions.filter(p => !(p.answered && !p.invalidated) &&
      (p.invalidated || indicators[p.key]?.indicator === PromptIndicators.PENDING)).length
    return { answered, total: answered + outstanding }
  }
  $: reviewerRequiredTallies = Object.fromEntries(sections.map(section => [section.key, reviewerRequiredTally(section, promptIndicator)]))

  function isPromptDisabled (app: typeof application, section: { requirements: ApplicationRequirement[] }, requirement: ApplicationRequirement, prompt: ApplicationRequirement['prompts'][number]) {
    const def = uiRegistry.getPrompt(prompt.key)
    const editMode = isInlineReviewerEditPrompt(def, requirement.type, prompt)
    const currentWorkflow = app.workflowStage ? app.workflowStage.key === section.requirements[0]?.workflowStage?.key : undefined
    return !!((!editMode && def?.formMode !== 'full') && (currentWorkflow || requirement.status !== enumRequirementStatus.MET))
  }
  function isNotApplicableLock (requirement: ApplicationRequirement, prompt: ApplicationRequirement['prompts'][number]) {
    return reviewerRequirementTypes.has(requirement.type) && requirement.status === enumRequirementStatus.NOT_APPLICABLE &&
      prompt.visibility === enumPromptVisibility.UNREACHABLE && !prompt.actions.update
  }
  // A section's header and tally go gray when it is not active in the current phase, which shows as any question disabled for a reason
  // other than its requirement not applying. A not-applicable requirement only disables its own questions, so on its own it grays the
  // section only when that leaves every question in the section disabled.
  function isSectionDisabled (app: typeof application, section: typeof sections[number]) {
    const questions = section.requirements.filter(requirement => reviewerRequirementTypes.has(requirement.type)).flatMap(requirement =>
      requirement.prompts.filter(isDisplayablePrompt).filter(prompt => !uiRegistry.getPrompt(prompt.key)?.automation).map(prompt => ({ requirement, prompt })))
    const disabled = questions.filter(({ requirement, prompt }) => isPromptDisabled(app, section, requirement, prompt))
    return disabled.some(({ requirement, prompt }) => !isNotApplicableLock(requirement, prompt)) || (questions.length > 0 && disabled.length === questions.length)
  }
  $: disabledSections = new Set(sections.filter(section => isSectionDisabled(application, section)).map(section => section.key))

  $: readyForWorkflow = !application.nextWorkflowStage && application.phase === 'READY_FOR_WORKFLOW' ? lastStageKey : undefined
  // the last panel of the review itself, wherever the layout put it: not a stage panel, and not one holding only acceptance
  // requirements, which come after the review and are the applicant's
  $: lastReviewPanel = sections.filter(section => section.requirements.every(r => !r.workflowStage?.key) &&
    !section.requirements.every(r => r.type === enumRequirementType.ACCEPTANCE)).pop()?.key
  // otherwise the button sits on that panel
  $: latestWorkflow = readyForWorkflow ?? lastReviewPanel
  // the "Complete program tasks" panel counts the prompts on this page carrying the red "Required" dot
  $: requiredAnswerCount = new Set(sections.flatMap(section => section.requirements.flatMap(r => r.prompts.filter(isDisplayablePrompt).map(p => p.key)))
    .filter(key => promptIndicator[key]?.indicator === PromptIndicators.PENDING)).size
  // A program with non-blocking workflow still open in the non-blocking phase is finished there, with completeApplication.
  // Any other program has nothing after its last review or blocking workflow step, so the "Complete program tasks" panel
  // takes over that step: it performs the final advance in place of that section's "Mark review complete", and undoes it in place
  // of "Edit answers".
  $: selfClosing = !application.completesAfterNonBlocking
  // the advance that lands on REVIEW_COMPLETE
  $: finalToReviewComplete = !!application.actions?.advanceWorkflow && !application.nextWorkflowStage
  $: finalAdvance = selfClosing && finalToReviewComplete
  // a single program with no blocking stages is never advanced: the API offers the request's Complete Review directly
  $: finalCompleteReview = selfClosing && !application.actions?.advanceWorkflow && application.phase === 'READY_FOR_WORKFLOW' &&
    !application.workflowStage && !!basicRequestData?.actions.completeReview
  $: completesRequestReview = finalCompleteReview || appRequest.applications.every(a => a.id === application.id ||
    a.phase === 'REVIEW_COMPLETE' || a.phase === 'COMPLETE' || a.ineligiblePhase === 'PREQUAL' || a.ineligiblePhase === 'QUALIFICATION')
  // marking the last program complete in non-blocking workflow completes the request with it (the API does both)
  $: finalizesRequest = !selfClosing && application.phase === 'READY_TO_COMPLETE' &&
    appRequest.applications.every(a => a.id === application.id || a.phase === 'COMPLETE')
  $: finalReverse = selfClosing && application.phase === 'REVIEW_COMPLETE' && !!application.actions?.reverseWorkflow
  let completionState: 'notready' | 'ready' | 'complete'
  $: completionState = isProgramComplete(application)
    ? 'complete'
    : (selfClosing ? finalAdvance || finalCompleteReview : application.phase === 'READY_TO_COMPLETE') ? 'ready' : 'notready'

  // questions this program is waiting on that are only shown under another program
  $: completionBlockers = sharedPromptBlockers(appRequest.applications, application).map(group => ({
    programTitle: group.programTitle,
    ineligible: group.ineligible,
    questions: group.questions.map(question => ({
      title: question.title,
      href: group.programKey && question.promptId ? `${resolve(`/requests/${appRequest.id}/approve/${group.programKey}`)}#dt-title-${question.promptId}` : undefined
    }))
  }))
  // answers the applicant has to correct that hold this program - the same list the notice at the top of the page shows
  $: completionCorrectionsText = programCorrectionsText(
    (basicRequestData?.correctionsOutstanding ?? []).filter(c => c.programsHeld.includes(application.title)),
    basicRequestData?.correctionsRequestedAt != null)
  // arriving from one of those links: the row may not have been rendered when the router looked for the anchor
  afterNavigate(async () => {
    const anchor = decodeURIComponent(window.location.hash.slice(1))
    if (!anchor.startsWith('dt-title-')) return
    await tick()
    document.getElementById(anchor)?.scrollIntoView({ block: 'center' })
  })

  async function completeProgram () {
    if (!selfClosing) {
      if (finalizesRequest && !await confirmFinalizeRequest()) return
      return await setProgramComplete(true)
    }
    if (finalAdvance) return await advanceWorkflow()
    if (!await confirmReleaseReview()) return
    loading = true
    await appRequestPhaseChange('completeReview')
  }

  async function editProgram () {
    if (selfClosing) await reverseWorkflow()
    else await setProgramComplete(false)
  }

  // the one panel "Edit answers" sits on: the stage being reversed onto, or the last review panel when reversing back into review.
  // Requirement statuses don't matter here - a disqualified review must be reversible, and the API decides via actions.reverseWorkflow
  $: reverseTarget = application.previousWorkflowStage
    ? sections.find(section => section.requirements[0]?.workflowStage?.key === application.previousWorkflowStage?.key)?.key
    : lastReviewPanel

  // the Tasks outline is pinned at the same offset as the right-hand sidebar in ApproveLayout, so the two travel down the page level
  const stickyShellHeader = getContext<UIShellStickyStore | undefined>(UISHELL_STICKY_CONTEXT) ?? writable({ height: 0 })

  function onOutlineClick (e: MouseEvent) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(e.target instanceof Element)) return
    const hash = e.target.closest('a')?.getAttribute('href')
    if (!hash?.startsWith('#')) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!target) return
    e.preventDefault()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
    target.focus({ preventScroll: true })
  }

  /** inline autoSave forms: refresh statuses/indicators only, never touch the live form */
  async function onPromptAutoSaved () {
    await refreshReviewData()
  }

  /** modal edit form: close first, so the dialog is not left hidden for the whole refresh */
  async function onPromptSaved () {
    loading = false
    closePromptDialog()
    await refreshReviewData()
  }

</script>
<div class="review-with-outline" style:--sticky-top="{$stickyShellHeader.height}px">
<!-- the rows are links, which the keyboard already activates as clicks -->
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
<div class="review-outline" on:click={onOutlineClick}>
  <ReviewerTasksOutline
    {sections}
    tallies={reviewerRequiredTallies}
    programTitle={application.title}
    state={completionState}
    requiredCount={requiredAnswerCount}
    blockers={completionBlockers}
    correctionsText={completionCorrectionsText}
    maxHeight="calc(100dvh - {$stickyShellHeader.height}px - 30px)"
  />
</div>
<div class="review-panels">
{#if basicRequestData}<CorrectionsOutstandingNotice {basicRequestData} />{/if}
{#each sections as section (section.key)}
  <div class="review-anchor" id="review-section-{section.key}" tabindex="-1">
  <Panel title={section.title} expandable expanded>
    <svelte:fragment slot="headerRight">
      {@const tally = reviewerQuestionTallies[section.key]}
      {#if tally?.total}
        <!-- visible pill is hidden from screen readers in favor of the spelled-out text, and the status role announces changes politely on autosave -->
        <span role="status" class="reviewer-question-tally">
          <span aria-hidden="true">
            <TagSet small tags={[{ label: `${tally.answered}/${tally.total} answered`, type: disabledSections.has(section.key) ? 'gray' : tally.answered === tally.total ? 'green' : 'yellow' }]} />
          </span>
          <span class="bx--visually-hidden">{tally.answered} of {tally.total} questions answered</span>
        </span>
      {/if}
    </svelte:fragment>
    {#if section.requirements.some(hasDisplayablePrompts)}
      <dl class="prompts" class:section-disabled={disabledSections.has(section.key)}>
        {#each section.requirements as requirement (requirement.id)}
          {#each requirement.prompts.filter(isDisplayablePrompt) as prompt (prompt.id)}
            {@const def = uiRegistry.getPrompt(prompt.key)}
            {@const isReviewerQuestion = reviewerRequirementTypes.has(requirement.type) && !def?.automation}
            {@const isAutomation = !!def?.automation}
            {@const editMode = isInlineReviewerEditPrompt(def, requirement.type, prompt)}
            {@const opensReviewDialog = isReviewerQuestion && def?.formMode === 'full'}
            {@const small = editMode && def?.formMode !== 'full' ? def?.formMode !== 'large' : def?.displayMode !== 'large'}
            {@const large = editMode && def?.formMode !== 'full' ? def?.formMode === 'large' : def?.displayMode === 'large'}
            {@const dtid = `dt-title-${prompt.id}`}
            {@const disabled = isPromptDisabled(application, section, requirement, prompt)}
            {#snippet correctionRequiredSelect(correction: typeof prompt.correctionsCaused[number], lowercase: boolean)}
              {@const editKey = `${prompt.id}:${correction.promptKey}`}
              {@const label = CORRECTION_REQUIREMENT_LABELS[correction.requirement]}
              {#if editingCorrectionRequired === editKey && !savingCorrectionRequired}
                <!-- shown only while choosing: leaving it, Escape, or a choice puts the underlined text back -->
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <span class="corrections-caused-required-edit" use:focusCorrectionSelect
                  on:focusout={() => { if (editingCorrectionRequired === editKey) editingCorrectionRequired = undefined }}
                  on:keydown={e => { if (e.key === 'Escape') editingCorrectionRequired = undefined }}>
                  <Select class="corrections-caused-required" size="sm" inline hideLabel labelText={CORRECTION_REQUIRED_HINT} selected={correction.requirement}
                    on:update={e => { const requirement = e.detail as CorrectionRequirement; if (requirement !== correction.requirement) { editingCorrectionRequired = undefined; void setCorrectionRequirement(correction.promptKey, requirement) } }}>
                    <!-- "never received" claims the applicant was asked, so it is offered only once they have been told (the API refuses it otherwise) -->
                    {#each CORRECTION_REQUIREMENTS.filter(value => value !== 'NEVER_RECEIVED' || correction.applicantNotifiedAt != null || correction.requirement === 'NEVER_RECEIVED') as value (value)}
                      <SelectItem {value} text={lowercase ? CORRECTION_REQUIREMENT_LABELS[value].toLowerCase() : CORRECTION_REQUIREMENT_LABELS[value]} />
                    {/each}
                  </Select>
                </span>
              {:else}
                <button type="button" class="corrections-caused-required-toggle" title={CORRECTION_REQUIRED_HINT} aria-label={`${CORRECTION_REQUIRED_HINT}, currently ${label.toLowerCase()}`} disabled={savingCorrectionRequired}
                  on:click={() => { editingCorrectionRequired = editKey }}>{lowercase ? label.toLowerCase() : label}</button>
              {/if}
            {/snippet}
            {#snippet correctionsCausedNotice()}
              {#if prompt.correctionsCaused.length && !prompt.invalidated}
                {@const returnSummary = correctionReturnSummary(prompt.correctionsCaused)}
                {@const anyRequired = prompt.correctionsCaused.some(c => c.requirement === 'REQUIRED')}
                {@const anyNeverReceived = prompt.correctionsCaused.some(c => c.requirement === 'NEVER_RECEIVED')}
                <!-- what the plain title says when it is not the dropdown: the most pressing state among the questions listed -->
                {@const plainTitle = `Applicant correction ${anyRequired ? 'required' : anyNeverReceived ? 'never received' : 'not required'}`}
                {@const maySetRequirement = !!basicRequestData?.actions.setCorrectionRequirement}
                <!-- one question: the title's own "required" is the dropdown. Otherwise each question gets one. -->
                {@const titleSelect = maySetRequirement && prompt.correctionsCaused.length === 1}
                <!-- told by a corrections release or a return, per question; "Yes" only when that holds for every question listed -->
                {@const applicantNotified = prompt.correctionsCaused.every(c => c.applicantNotifiedAt != null)}
                <!-- stays a warning for a correction that never came; only "not required" across the board settles it to info -->
                <InlineNotification class="corrections-caused" kind={anyRequired || anyNeverReceived ? 'warning' : 'info'} title={plainTitle} lowContrast hideCloseButton>
                  <svelte:fragment slot="titleChildren">
                    {#if titleSelect}
                      <span class="corrections-caused-title">Applicant correction {@render correctionRequiredSelect(prompt.correctionsCaused[0], true)}</span>
                    {:else}
                      {plainTitle}
                    {/if}
                  </svelte:fragment>
                  <!-- not a nested dl the page's own dl.prompts styles every dt/dd beneath it -->
                  <div class="corrections-caused-detail">
                    {#each prompt.correctionsCaused as correction, i (correction.promptKey)}
                      <span class="corrections-caused-label">{i > 0 ? '' : prompt.correctionsCaused.length > 1 ? 'Applicant questions:' : 'Applicant question:'}</span>
                      <div class="corrections-caused-row">
                        <span class="corrections-caused-prompt">{correction.title}</span>
                        {#if maySetRequirement && !titleSelect}
                          {@render correctionRequiredSelect(correction, false)}
                        {:else if !maySetRequirement && prompt.correctionsCaused.length > 1}
                          <!-- no permission to change it: the same words as plain text, no underline, tooltip or label. A single question's state is in the title. -->
                          <span class="corrections-caused-setting">{CORRECTION_REQUIREMENT_LABELS[correction.requirement]}</span>
                        {/if}
                      </div>
                    {/each}
                    <span class="corrections-caused-label">Applicant notified:</span>
                    <div class="corrections-caused-notified">{applicantNotified ? 'Yes' : 'No'}</div>
                  </div>
                  {#if returnSummary}
                    <div class="corrections-caused-note">{returnSummary}</div>
                  {/if}
                </InlineNotification>
              {/if}
            {/snippet}
            {#snippet editButtons()}
              {#if prompt.actions.update}
                {#if prompt.invalidated && !applicantRequirementTypes.has(requirement.type)}
                  <Button kind="primary" size="field" class="prompt-edit mr-2" icon={Review} iconDescription="Review corrections" id="edit-btn-{prompt.id}" aria-labelledby="edit-btn-{prompt.id} {dtid}" on:click={editPrompt(prompt, true)} />
                {:else if opensReviewDialog}
                  <Button kind="secondary" size="field" icon={SidePanelOpenFilled} class="prompt-dialog-open" id="edit-btn-{prompt.id}" aria-labelledby="edit-btn-{prompt.id} {dtid}" on:click={editPrompt(prompt, false, true)}>{uiRegistry.reviewerDialogButtonText(prompt.key)}</Button>
                {:else}
                  <Button kind="ghost" size="field" icon={Edit} iconDescription="Edit" class="prompt-edit" id="edit-btn-{prompt.id}" aria-labelledby="edit-btn-{prompt.id} {dtid}" on:click={editPrompt(prompt)} />
                {/if}
              {/if}
            {/snippet}
            <dt class:small class:large class:isReviewerQuestion class:disabled={disabled} class:bg-tagyellow-200={isAutomation}>
            <div class="dt-title">
            {#if promptIndicator[prompt.key]?.indicator && (promptIndicator[prompt.key].indicator !== PromptIndicators.PENDING || (isReviewerQuestion && prompt.actions.update))}
                <div class="indicator-tooltip" class:indicator-pending={promptIndicator[prompt.key].indicator === PromptIndicators.PENDING}>
                <Tooltip align="start" direction="bottom">
                    <svelte:fragment slot="icon">
                    {#if promptIndicator[prompt.key]?.indicator === PromptIndicators.AUTOMATION}
                        <MachineLearning size={20} />
                    {:else if promptIndicator[prompt.key]?.indicator === PromptIndicators.WARNING}
                        <WarningIconYellow />
                    {:else if promptIndicator[prompt.key]?.indicator === PromptIndicators.DISQUALIFYING}
                        <WarningFilled size={20} class="disqualifying-icon" style="fill: var(--cds-support-error, #da1e28)" />
                    {:else if promptIndicator[prompt.key]?.indicator === PromptIndicators.PENDING}
                        <svg class="pending-dot" xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
                          <circle cx="4" cy="4" r="4" />
                        </svg>
                    {/if}
                    </svelte:fragment>
                    {promptIndicator[prompt.key]?.reason}
                </Tooltip>
                </div>
            {/if}
            <div id={dtid}>
                {prompt.title}
            </div>
            {#if basicRequestData?.correctionsRequestedAt && waitingOnApplicant.has(prompt.key) && applicantRequirementTypes.has(requirement.type)}
              <TagSet tags={[{ label: 'Waiting on applicant', type: 'magenta' }]} />
            {/if}
            </div>
            {#if large && !editMode}
              {@render editButtons()}
            {/if}
            </dt>
            <dd class="flow" class:small class:large class:isReviewerQuestion class:disabled={disabled} class:bg-tagyellow-200={isAutomation} role={editMode ? 'group' : undefined} aria-labelledby={dtid}>
              {#if editMode}
                <Form bind:store={saveQueue.stores[prompt.id]} preload={prompt.preloadData} submit={onPromptSubmit(prompt)} validate={onPromptValidate(prompt)} autoSave on:autosaved={onPromptAutoSaved} let:data let:messages>
                    <svelte:component this={def?.formComponent} {data} appRequestData={appRequest.data} prestageData={{latest: prompt.prestageData, current: appRequest.data[prompt.key]?.__prestage}} fetched={prompt.fetchedData} configData={prompt.configurationData} gatheredConfigData={prompt.gatheredConfigData}  invalidated={prompt.invalidated} invalidatedReason={prompt.invalidatedReason} statusReasons={currentStatusReasons[prompt.key] ?? []} />
                    {#each statusReasonsToFeedback(currentStatusReasons[prompt.key], { blamedOnly: true, statuses: uiRegistry.statusReasonNotificationStatuses(prompt.key, 'reviewer') }) as message}
                      <FormInlineNotification {message} />
                    {/each}
                    {#each messages as message (message.message, message.type)}
                      <FormInlineNotification {message} />
                    {/each}
                  </Form>
                  {@render correctionsCausedNotice()}
              {:else}
                <div class="display-wrap">
                  <RenderDisplayComponent
                    {def}
                    appRequestId={appRequest.id}
                    appData={appRequest.data}
                    prompt={prompt}
                    prestageData={{latest: prompt.prestageData, current: appRequest.data[prompt.key]?.__prestage}}
                    configData={prompt.configurationData}
                    gatheredConfigData={prompt.gatheredConfigData}
                    statusReasons={currentStatusReasons[prompt.key] ?? []}
                    showInlineReviewNotification={prompt.actions.update && prompt.invalidated && !applicantRequirementTypes.has(requirement.type)} />
                </div>
                {#if !large}
                  {@render editButtons()}
                {/if}
                {@render correctionsCausedNotice()}
              {/if}
            </dd>
          {/each}
        {/each}
      </dl>
    {:else if section.requirements[0]?.workflowStage && section.requirements[0]?.workflowStage.key === application.workflowStage?.key}
      No questions need to be answered in this section. You may advance to the next step.
    {:else}
      No questions in this section.
    {/if}
    {#if !section.requirements.every(r => r.type === enumRequirementType.PREQUAL) && ((application.actions?.advanceWorkflow && !finalAdvance) || (application.actions?.reverseWorkflow && !finalReverse))}
      <div class="flex justify-end mt-8">
        {#if application.actions?.advanceWorkflow && !finalAdvance && (application.workflowStage?.key ? application.workflowStage?.key === section.requirements[0]?.workflowStage?.key : section.key === latestWorkflow)}
          <!-- the advance that lands on 'Review complete' releases the result to the applicant, so it is named for that -->
          <Button size="small" on:click={advanceWorkflow}>{finalToReviewComplete ? 'Mark review complete' : 'Mark complete'}</Button>
        {:else if application.actions?.reverseWorkflow && !finalReverse && section.key === reverseTarget}
          <Button kind='secondary' size="small" on:click={reverseWorkflow}>{application.reversePending ? 'Cancel edit request' : 'Edit answers'}</Button>
        {/if}
      </div>
      {#if application.reversePending && application.actions?.reverseWorkflow && !finalReverse && section.key === reverseTarget}
        <p class="reverse-pending" role="status">
          {reverseBlockerWording.pending}
          {#each reversePendingLinks as link (link.href)}
            <a class="bx--link" href={link.href}>Open {link.title}</a>
          {/each}
        </p>
      {/if}
    {/if}
  </Panel>
  </div>
{/each}
<div class="review-anchor" id="complete-program-tasks" tabindex="-1">
<ProgramCompletionPanel
  title={application.title}
  state={completionState}
  canComplete={selfClosing ? finalAdvance || finalCompleteReview : !!application.actions?.completeApplication}
  canReopen={selfClosing ? finalReverse : !!application.actions?.reopenApplication}
  reopenLabel={finalReverse && application.reversePending ? 'Cancel edit request' : 'Edit program'}
  pendingText={finalReverse && application.reversePending ? reverseBlockerWording.pending : ''}
  pendingLinks={finalReverse && application.reversePending ? reversePendingLinks : []}
  requiredCount={requiredAnswerCount}
  blockers={completionBlockers}
  correctionsText={completionCorrectionsText}
  on:complete={completeProgram}
  on:reopen={editProgram}
/>
</div>
</div>
</div>

{#if showPromptDialog && promptBeingEdited}
{@const formMode = uiRegistry.getPrompt(promptBeingEdited.key)?.formMode === 'full' ? 'large' : undefined}
  <PanelFormDialog
    id={editDialogFormId}
    title={editingPromptWithData?.invalidated ? `Review correction "${editingPromptWithData?.title}"` : editingViaReviewDialog ? uiRegistry.reviewerDialogButtonText(promptBeingEdited.key) : 'Edit Prompt'}
    bind:open={showPromptDialog}
    on:cancel={closePromptDialog}
    submit={onPromptSubmit(editingPromptWithData, true)}
    validate={onPromptValidate(editingPromptWithData, true)}
    on:saved={onPromptSaved}
    disableSaveUntilChanged={!editingPromptWithData?.allowSaveWithoutChanges} // allow saving without changes if prompt was previously invalidated ...accomodates reviewer saying no changes required on correction check
    centered={!formMode}
    size={formMode}
    preload={editingPromptWithData?.preloadData}
    let:data
  >
    {#if editingPromptWithData}
      {@const def = uiRegistry.getPrompt(editingPromptWithData.key)}
      <div class='font-medium text-center mt-2'>
        <p class="text-xl font-medium ">{editingPromptWithData.title}</p>
      </div>
      {#if def?.formComponent == null}
        <MissingDefinitionNotification kind="prompt" definitionKey={editingPromptWithData.key} />
      {:else}
      <svelte:component
        this={def.formComponent}
        appRequestId={appRequest.id}
        {data}
        appRequestData={editingPromptWithData.data}
        prestageData={{
          latest: editingPromptWithData.prestageData,
          current: appRequest.data[editingPromptWithData.key]?.__prestage
        }}
        fetched={editingPromptWithData.fetchedData}
        configData={editingPromptWithData.configurationData}
        gatheredConfigData={editingPromptWithData.gatheredConfigData}
        invalidated={editingPromptWithData.invalidated}
        invalidatedReason={editingPromptWithData.invalidatedReason}
        statusReasons={currentStatusReasons[editingPromptWithData.key] ?? []}
      />
      {#each statusReasonsToFeedback(currentStatusReasons[editingPromptWithData.key], { blamedOnly: true, statuses: uiRegistry.statusReasonNotificationStatuses(editingPromptWithData.key, 'reviewer') }) as message}
        <FormInlineNotification {message} />
      {/each}
      {/if}
    {:else if fetchingEditPrompt}
      {@const loader = uiRegistry.getPrompt(promptBeingEdited.key)?.loader}
      <div class='font-medium text-center mt-2'>
        <p class="text-xl font-medium ">{promptBeingEdited.title}</p>
      </div>
      {#if loader}
        <DelayedSkeleton {loader} />
      {/if}
    {/if}
  </PanelFormDialog>
{/if}

<style>
  .reverse-pending {
    margin-top: 0.5rem;
    text-align: right;
    font-size: 0.75rem;
    color: var(--cds-text-secondary, #525252);
  }
  .reverse-pending :global(a.bx--link) {
    font-size: inherit;
    text-decoration: underline;
    margin-left: 0.5rem;
  }
  .review-with-outline {
    display: flex;
    align-items: flex-start;
    gap: 15px;
  }
  /* same offset as .review-sidebar in ApproveLayout. ProgressOutline is sticky on its own, but inside a wrapper
     of its own height that never engages, so this is the rule that applies. No ancestor may set overflow. */
  .review-outline {
    flex: 0 0 17rem;
    position: sticky;
    z-index: 1;
    top: calc(var(--sticky-top, 0px) + 15px);
  }
  .review-panels {
    flex: 1 1 0;
    min-width: 0;
  }
  .review-anchor {
    scroll-margin-top: calc(var(--sticky-top, 0px) + 15px);
  }
  .review-anchor:focus:not(:focus-visible) {
    outline: none;
  }
  /* too narrow for both columns: the outline sits above the questions and stops following the page */
  @container (max-width: 44rem) {
    .review-with-outline {
      flex-direction: column;
      align-items: stretch;
    }
    .review-outline {
      flex-basis: auto;
      position: static;
    }
  }
  /* here ProgressOutline is only its popout button, which is small enough to keep in reach */
  @media (max-width: 744px) {
    .review-with-outline {
      flex-direction: column;
      align-items: stretch;
    }
    .review-outline {
      flex-basis: auto;
      position: sticky;
    }
  }
  dl.prompts {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    align-items: stretch;
    gap: 0;
    margin: -16px;
  }
  .prompts dt, .prompts dd {
    position: relative;
    border-bottom: 1px solid var(--cds-border-subtle);
    padding: 1rem 15px;
  }
  .corrections-caused-detail {
    flex-basis: 100%;
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    column-gap: 1rem;
    row-gap: 0.25rem;
    margin-top: 0.25rem;
    font-size: 0.875rem;
    line-height: 1.4;
  }
  .corrections-caused-label {
    color: var(--cds-text-secondary);
  }
  .corrections-caused-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.25rem 1rem;
  }
  .corrections-caused-title {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 0.375rem;
  }
  /* the dropdown stands in for a word of the title, so it takes the title's weight and no more room than the word */
  .corrections-caused-title :global(.bx--select-input) {
    font-weight: 600;
  }
  .corrections-caused-title :global(.bx--select--inline),
  .corrections-caused-title :global(.bx--select-input__wrapper) {
    width: auto;
  }
  .corrections-caused-required-toggle {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    /* the standard link blue, so it reads as something to click */
    color: var(--cds-link-01, #0f62fe);
    text-decoration: underline;
    cursor: pointer;
  }
  .corrections-caused-required-toggle:disabled {
    cursor: default;
    opacity: 0.6;
  }
  .corrections-caused-required-toggle:focus-visible {
    outline: 2px solid var(--cds-focus, #0f62fe);
    outline-offset: 2px;
  }
  .corrections-caused-row :global(.corrections-caused-required) {
    flex: 0 0 auto;
  }
  .corrections-caused-note {
    flex-basis: 100%;
    margin-top: 0.5rem;
    font-size: 0.875rem;
    line-height: 1.4;
  }
  .prompts dt.small {
    padding-right: 15px;
  }
  .prompts dt.large, .prompts dd.large {
    grid-column: span 2;
  }
  /* keeps read-only answers clear of the absolutely positioned edit button */
  .prompts dd .display-wrap {
    padding-right: 1rem;
  }
  /* When a display component's root is a PromptDisplayGrid — directly, through the
     read-only .display-wrap, or through the <form> of an inline edit (formMode 'large') —
     hand it our column tracks via subgrid so its challenge/response rows align with the
     real prompt rows. */
  .prompts dd.large:has(> :global(.prompt-display-grid)),
  .prompts dd.large:has(> .display-wrap > :global(.prompt-display-grid)),
  .prompts dd.large:has(> :global(form > .prompt-display-grid)) {
    display: grid;
    grid-template-columns: subgrid;
    align-content: start;
    padding: 0;
    border-bottom: none;
    --prompt-display-subgrid: subgrid;
    --prompt-display-row-padding: 1rem 15px;
    --prompt-display-challenge-padding-left: 32px;
  }
  .prompts dd.large:has(> :global(.prompt-display-grid)) > :global(*),
  .prompts dd.large:has(> .display-wrap > :global(.prompt-display-grid)) > :global(*),
  .prompts dd.large:has(> :global(form > .prompt-display-grid)) > :global(*) {
    grid-column: 1 / -1;
  }
  .prompts dd.large > .display-wrap:has(> :global(.prompt-display-grid)) {
    display: grid;
    grid-template-columns: subgrid;
    padding-right: 0;
  }
  .prompts dd.large > .display-wrap:has(> :global(.prompt-display-grid)) > :global(*) {
    grid-column: 1 / -1;
  }
  .prompts dd.large > :global(form:has(> .prompt-display-grid)) {
    display: grid;
    grid-template-columns: subgrid;
  }
  .prompts dd.large > :global(form:has(> .prompt-display-grid) > *) {
    grid-column: 1 / -1;
  }
  .prompts dt.isReviewerQuestion, .prompts dd.isReviewerQuestion {
    background-color: var(--background-cool-light);
  }
  .prompts dt.isReviewerQuestion:not(.disabled):not(.large), .prompts dd.isReviewerQuestion:not(.disabled) {
    border-bottom-color: var(--cds-border-strong-01, #8d8d8d);
  }
  .prompts dd.large.isReviewerQuestion:not(.disabled):has(> :global(.prompt-display-grid))::after,
  .prompts dd.large.isReviewerQuestion:not(.disabled):has(> .display-wrap > :global(.prompt-display-grid))::after,
  .prompts dd.large.isReviewerQuestion:not(.disabled):has(> :global(form > .prompt-display-grid))::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    border-bottom: 1px solid var(--cds-border-strong-01, #8d8d8d);
    pointer-events: none;
  }
  .prompts dt.isReviewerQuestion.disabled, .prompts dd.isReviewerQuestion.disabled {
    background-color: #f2f2f2;
    color: #8C8C8C;
  }
  .prompts dt {
    display: flex;
    align-items: center;
    gap: 4px;
    padding-left: 32px;
  }
  .prompts dt :global(.bx--btn.prompt-edit),
  .prompts dd :global(.bx--btn.prompt-edit) {
    position: absolute;
    top: 0.35rem;
    right: 0;
    margin: 0;
  }
  .prompts dt .dt-title {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }
  .prompts dt.large:has(> :global(.prompt-dialog-open)) {
    display: grid;
    grid-template-columns: subgrid;
    padding: 0;
  }
  .prompts dt.large:has(> :global(.prompt-dialog-open)) > .dt-title {
    padding: 1rem 15px 1rem 32px;
  }
  .prompts dt.large > :global(.bx--btn.prompt-dialog-open) {
    grid-column: 2;
    justify-self: start;
    align-self: center;
    margin: 0.5rem 15px;
  }
  .prompts dt .indicator-tooltip {
    display: inline-block;
    margin-left: -24px;
  }
  .prompts dt .indicator-tooltip.indicator-pending {
    position: absolute;
    top: 12px;
    left: 4px;
    margin-left: 0;
  }
  .prompts dt .indicator-tooltip :global(> div) {
    line-height: 0;
  }
  .prompts dt .indicator-tooltip :global(> div .bx--tooltip--shown) {
    line-height: 1.2;
  }
  .prompts dt :global(.warning-icon) {
    fill: var(--cds-support-warning-inverse, #f1c21b);
  }
  :global(.disqualifying-icon) {
    fill: var(--cds-support-error, #da1e28);
  }
  .pending-dot {
    width: 8px;
    height: 8px;
    aspect-ratio: 1/1;
    fill: var(--cds-support-error, #da1e28);
  }
  :global(.panel:has(.prompts.section-disabled) .panel-header) {
    background-color: #8C8C8C !important;
  }
</style>
