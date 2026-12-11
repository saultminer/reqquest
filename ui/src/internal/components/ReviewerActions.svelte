<script lang="ts">
  import { toasts } from '@txstate-mws/svelte-components'
  import { confirmationStore } from '@txstate-mws/carbon-svelte'
  import { Loading } from "carbon-components-svelte"
  import { Button, Select, SelectItem } from 'carbon-components-svelte'
  import { InfoCard, phaseChangeSuccessMessage } from '@reqquest/ui'
  import { phaseChangeMutations, type PhaseChangeMutations } from '@reqquest/ui'
  import { invalidateAll } from '$app/navigation'
  import { api, type BasicRequestData } from '$internal/api'
  import type { PageData } from '../../routes/requests/[id]/approve/[programKey]/$types'
  import { uiRegistry } from '$local'
  import DocumentExport from 'carbon-icons-svelte/lib/DocumentExport.svelte'
  import { exportTitle } from '../appreq-utils.js'
  import { longNumericTime } from '../util.js'
  import PrintExport from './PrintExport.svelte'

  
  export let application: PageData['appRequest']['applications'][0]
  export let basicRequestData: BasicRequestData
  export let requestId: string

  $: loading = false



  let printExport: PrintExport

  // prints the reviewer export in place
  async function exportRequest () {
    if (!basicRequestData) return
    try {
      // this screen only knows the one request, so ask whether the applicant has others in the period
      const count = await api.countAppRequestsInPeriod(basicRequestData.applicant.login, basicRequestData.period.id)
      await printExport.print(requestId, {
        reviewerView: true,
        title: exportTitle({ id: requestId, period: basicRequestData.period }, uiRegistry, count > 1, basicRequestData.applicant.fullname),
        subtitle: `Complete ${uiRegistry.getWord('appRequest').toLowerCase()} details for review.`
      })
    } catch (error) {
      toasts.add({ type: 'error', title: `Could not export ${uiRegistry.getWord('appRequest').toLowerCase()}`, message: 'An unknown error occurred.' })
      console.error('Error exporting application:', error)
    }
  }

  type AppRequestAction = PhaseChangeMutations | 'reopen' | 'close' | 'reclaimFromApplicant'
  // `key` is the field on both `actions` (available right now) and `applicableActions` (could ever apply to
  // this user in this period). Not applicable: hidden. Applicable but not available: shown disabled.
  const appRequestWord = uiRegistry.getWord('appRequest').toLowerCase()
  const appRequestActionOptions: { value: AppRequestAction, text: string, key: keyof NonNullable<BasicRequestData>['applicableActions'] }[] = [
    { value: 'completeReview', text: 'Initial review complete', key: 'completeReview' },
    { value: 'completeRequest', text: `Finalize ${appRequestWord} review`, key: 'completeRequest' },
    { value: 'reopen', text: `Reopen ${appRequestWord}`, key: 'reopen' },
    { value: 'close', text: `Close ${appRequestWord}`, key: 'close' },
    { value: 'requestCorrections', text: 'Request corrections from applicant', key: 'requestCorrections' },
    { value: 'returnToApplicant', text: 'Return to applicant', key: 'returnToApplicant' },
    { value: 'reclaimFromApplicant', text: 'Reclaim from applicant', key: 'reclaimFromApplicant' },
    { value: 'returnToOffer', text: 'Return to \'Offer pending\'', key: 'returnToOffer' },
    { value: 'returnToReview', text: 'Return to \'In review\'', key: 'returnToReview' },
    { value: 'returnToNonBlocking', text: 'Reactivate review', key: 'returnToNonBlocking' },
    { value: 'submitAppRequest', text: 'Submit on behalf of applicant', key: 'submit' }
  ]
  $: visibleActions = appRequestActionOptions
    .filter(o => basicRequestData?.applicableActions[o.key])
    .map(o => ({ ...o, disabled: !basicRequestData?.actions[o.key] }))

  let appRequestAction: '' | AppRequestAction = ''
  // a reload can take the chosen action away
  $: if (appRequestAction && !visibleActions.some(o => o.value === appRequestAction && !o.disabled)) appRequestAction = ''
  async function onAppRequestAction () {
    loading = true
    if ((phaseChangeMutations as readonly string[]).includes(appRequestAction)) {
      await appRequestPhaseChange(appRequestAction as PhaseChangeMutations)
    } else if (appRequestAction === 'close') {
      await closeRequest()
    } else if (appRequestAction === 'reopen') {
      await reopenRequest()
    } else if (appRequestAction === 'reclaimFromApplicant') {
      await reclaimRequest()
    }
    appRequestAction = ''
    loading = false
  }

  async function appRequestPhaseChange (action: PhaseChangeMutations) {
    const response = await api.appRequestPhaseChange(requestId, action)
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

  async function closeRequest () {
    const response = await api.closeAppRequest(requestId)
    await invalidateAll()
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: `Could not close ${uiRegistry.getWord('appRequest').toLowerCase()}`,
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      toasts.add({
        type: 'success',
        message: `${uiRegistry.getWord('appRequest')} closed.`
      })
    }
    
  }

  async function reopenRequest () {
    const response = await api.reopenAppRequest(requestId)
    await invalidateAll()
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: `Could not reopen ${uiRegistry.getWord('appRequest').toLowerCase()}`,
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
    } else {
      toasts.add({
        type: 'success',
        message: `${uiRegistry.getWord('appRequest')} reopened.`
      })
    }
  }

  async function reclaimRequest () {
    const returnedOn = basicRequestData?.returnedToApplicantAt ? ` on ${longNumericTime(basicRequestData.returnedToApplicantAt)}` : ''
    const confirmDiscard = async () => await confirmationStore.confirm(
      `The applicant has changed answers since this ${appRequestWord} was returned${returnedOn}, but left it incomplete, so it cannot be submitted as it stands. Reclaiming restores the version that was returned and their changes will be lost.`,
      { title: `Discard the applicant's changes?`, yesText: 'Reclaim and discard changes', noText: 'Cancel', danger: true }
    )
    let discardChanges = false
    if (basicRequestData?.reclaimOutcome === 'REVERT_DISCARD') {
      loading = false
      if (!await confirmDiscard()) return
      discardChanges = true
    } else if (basicRequestData?.reclaimOutcome === 'RESTORE_UNCHANGED') {
      loading = false
      const proceed = await confirmationStore.confirm(
        `The applicant has not changed this ${appRequestWord} since it was returned${returnedOn}. It will go back into review exactly as it was.`,
        { title: `Reclaim ${appRequestWord} from applicant`, yesText: 'Reclaim', noText: 'Cancel' }
      )
      if (!proceed) return
    }
    loading = true
    let response = await api.reclaimFromApplicant(requestId, discardChanges)
    // the applicant saved after this page loaded, so the confirmation was never shown
    if (!response.success && !discardChanges && response.messages.some(m => m.path === 'discardChanges')) {
      loading = false
      await invalidateAll()
      if (!await confirmDiscard()) return
      loading = true
      response = await api.reclaimFromApplicant(requestId, true)
    }
    await invalidateAll()
    loading = false
    if (!response.success) {
      toasts.add({
        type: 'error',
        title: `Could not reclaim ${appRequestWord}`,
        message: response.messages.map(m => m.message).join('\n') || 'An unknown error occurred.'
      })
      return
    }
    const word = uiRegistry.getWord('appRequest')
    const messages: Record<string, string> = {
      SUBMIT_CURRENT: `${word} reclaimed with the applicant's current answers and returned to review.`,
      RESTORE_UNCHANGED: `${word} reclaimed unchanged and returned to review.`,
      REVERT_DISCARD: `${word} reclaimed and restored to the version returned${returnedOn}. The applicant's changes were discarded.`
    }
    const applicant = basicRequestData?.applicant
    const notified = response.applicantNotified
      ? `${applicant ? `${applicant.fullname} (${applicant.login})` : 'The applicant'} was notified by email.`
      : 'The applicant was not notified by email.'
    toasts.add({ type: 'success', message: `${messages[response.reclaimOutcome ?? ''] ?? `${word} reclaimed and returned to review.`} ${notified}` })
  }

  let appAction: '' | 'advanceWorkflow' | 'reverseWorkflow' = ''
  async function onAppAction () {
    if (appAction === 'advanceWorkflow') {
      await advanceWorkflow()
    } else if (appAction === 'reverseWorkflow') {
      await reverseWorkflow()
    }
  }

  async function advanceWorkflow () {
    loading = true
    const response = await api.advanceWorkflow(application.id)     
    await invalidateAll()    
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

  async function reverseWorkflow () {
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
      toasts.add({
        type: 'success',
        message: 'Application workflow reversed.'
      })
    }
  }
</script>

{#if loading}  
    <Loading />    
{/if}

<PrintExport bind:this={printExport} {uiRegistry} />

{#if visibleActions.length}
<InfoCard title='Reviewer Actions'>
<div slot='header-right'>
  <Button aria-label='export' on:click={exportRequest} kind="secondary" size="small" icon={DocumentExport} class="ml-[32px]" />
</div>
  <div class="flow">
    <!-- <Select bind:selected={appAction} labelText="Next step" size="sm">
      <SelectItem value="" text="Choose one" />
      <SelectItem disabled={!application.actions.advanceWorkflow} value="advanceWorkflow" text="Mark complete" />
      <SelectItem disabled={!application.actions.reverseWorkflow} value="reverseWorkflow" text={'Return to ' + (application.previousWorkflowStage?.title ?? 'Review')} />
    </Select>
    <Button disabled={!appAction} on:click={onAppAction} size="small" class="[ w-full ]">Update program</Button> -->

    <Select bind:selected={appRequestAction} labelText={`${uiRegistry.getWord('appRequest')} action`} size="sm">
      <SelectItem value="" text="Choose one" />
      {#each visibleActions as option (option.value)}
        <SelectItem disabled={option.disabled} value={option.value} text={option.text} />
      {/each}
    </Select>
    <Button disabled={!appRequestAction} on:click={onAppRequestAction} size="small" class="[ w-full ]">Update {appRequestWord}</Button>
  </div>
</InfoCard>
{/if}
