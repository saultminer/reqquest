<script lang="ts">
  import type { ActionItem } from '@txstate-mws/carbon-svelte'
  import { Card, TagSet } from '@txstate-mws/carbon-svelte'
  import { Button } from 'carbon-components-svelte'
  import { goto } from '$app/navigation'
  import { resolve } from '$app/paths'
  import { correctionItems, DEFAULT_INVALIDATED_REASON, getApplicationStatusInfo, getAppRequestStatusInfo, getNavigationButton, promptsNeedingCorrection } from '../status-utils.js'
  import { longNumericTime } from '../util.js'
  import { uiRegistry } from '$local'
  import type { PageData } from '../../routes/dashboards/applicant/$types'
  import StatusMessageList from './StatusMessageList.svelte'
  import WarningIconYellow from './WarningIconYellow.svelte'

  // Type for the partial AppRequest data passed from dashboard
  type DashboardAppRequest = PageData['appRequests'][number]

  export let request: DashboardAppRequest
  export let actions: ActionItem[] = []
  export let showAcceptanceButtons = true
  export let onAcceptanceNavigate: ((requestId: string) => void) | undefined = undefined

  $: corrections = request.actions.viewCorrectionsUI ? correctionItems(request.applications) : []
  $: baseStatusInfo = getAppRequestStatusInfo(request.status, request.phase, request.closedAt)
  $: statusInfo = corrections.length
    ? { ...baseStatusInfo, tags: [{ label: 'Corrections needed', type: 'magenta' as const }], description: `The reviewer has asked for ${corrections.length === 1 ? 'a correction' : 'corrections'} before review can finish. Only the requested answers can be changed.`, waitingOn: 'Applicant' }
    : baseStatusInfo
  $: hideProgramStatuses = request.status === 'CANCELLED' || request.status === 'WITHDRAWN'
  // this may be a row of a shared prompt that the apply navigation does not show, the prompt route redirects it to the one it does
  $: firstInvalidatedPrompt = promptsNeedingCorrection(request.applications
    .flatMap(app => app.requirements)
    .flatMap(req => req.prompts))[0]
  $: navButton = corrections.length
    ? { label: 'Make corrections', href: `/requests/${request.id}/corrections` }
    : firstInvalidatedPrompt
    ? { label: 'Make corrections', href: `/requests/${request.id}/apply/${firstInvalidatedPrompt.id}` }
    : getNavigationButton(request.status, request.id)

  async function handleAcceptanceClick () {
    if (onAcceptanceNavigate) {
      onAcceptanceNavigate(request.id)
    } else {
      await goto(resolve(`/requests/${request.id}/apply`))
    }
  }
</script>

<div class="app-request-card">
<Card
  title={request.period.name}
  subhead={`Started: ${longNumericTime(request.createdAt)}`}
  tags={statusInfo.tags}
  tagsInBody
  {actions}
  forceOverflow={true}
  navigations={navButton ? [navButton] : []}>

  <!-- Status description -->
  {#if statusInfo.description}
    <p class="pl-1.5 mb-4 text-sm">{statusInfo.description}</p>
  {/if}

  <!-- Benefits section -->
  <div class="rounded">
    <h4 class="m-0 mb-2 text-lg benefits-title">Potential benefits</h4>
    <p class="m-0 mb-3 benefits-subtitle text-sm">Benefit results will be finalized once the {uiRegistry.getWord('appRequest').toLowerCase()} submission and review is completed.</p>

    {#if request.applications.length > 0}
      {#each request.applications as application (application.id)}
        {@const invalidatedPrompts = promptsNeedingCorrection(application.requirements.flatMap(req => req.prompts))}
        {@const warningReqs = application.requirements.filter(r => r.status === 'WARNING' && r.statusReason)}
        {@const appStatusTags = invalidatedPrompts.length > 0
          ? [{ label: 'Needs corrections', type: 'magenta' as const }]
          : getApplicationStatusInfo(application.status, request.phase, request.closedAt, application.rescindedStatus).map(info => ({ label: info.label, type: info.color }))}
        <div class="program-status py-2 px-4 mb-4">
          <div class="flex items-center">
            <span class="font-medium">{application.title}</span>
            {#if !hideProgramStatuses}
              <div class="tagwrap">
                <TagSet tags={appStatusTags} />
              </div>
              {#if (application.status === 'PENDING' || application.status === 'ELIGIBLE') && warningReqs.length > 0}
                <WarningIconYellow size={20} />
              {/if}
            {/if}

            <!-- Acceptance buttons -->
            {#if showAcceptanceButtons && (request.status === 'ACCEPTANCE' || request.status === 'READY_TO_ACCEPT') && application.status === 'ELIGIBLE'}
              <Button kind="primary" size="small" class="ml-auto"
                on:click={handleAcceptanceClick}>
                {request.status === 'READY_TO_ACCEPT' ? 'Accept Offer' : 'Review Offer'}
              </Button>
            {/if}
          </div>

          <!-- Status reason -->
          {#if !hideProgramStatuses && application.statusReason && application.status !== 'INELIGIBLE' && invalidatedPrompts.length === 0}
            <p class="status-reason mt-2 mb-0 text-sm">{application.statusReason}</p>
          {/if}

          <!-- Warnings for PENDING/ELIGIBLE applications -->
          {#if !hideProgramStatuses && (application.status === 'PENDING' || application.status === 'ELIGIBLE') && warningReqs.length > 0}
            <StatusMessageList
              items={warningReqs.map(r => ({ id: r.id, message: r.statusReason! }))}
              variant="warning"
              accordionTitle="Multiple warnings" />
          {/if}

          <!-- Failed requirements for INELIGIBLE applications -->
          {#if !hideProgramStatuses && application.status === 'INELIGIBLE' && application.requirements}
            {@const failedRequirements = application.requirements.filter(req => req.status === 'DISQUALIFYING' && req.statusReason)}
            <StatusMessageList
              items={failedRequirements.map(r => ({ id: r.id, message: r.statusReason! }))}
              accordionTitle="Multiple eligibility issues" />
          {/if}

          <!-- Corrections needed for non-INELIGIBLE applications -->
          {#if !hideProgramStatuses && invalidatedPrompts.length > 0}
            <StatusMessageList
              items={invalidatedPrompts.map(p => ({ id: p.id, message: p.invalidatedReason ?? DEFAULT_INVALIDATED_REASON }))}
              accordionTitle="Multiple corrections needed" />
          {/if}
        </div>
      {/each}
    {:else}
      <p>No benefits associated with this {uiRegistry.getWord('appRequest').toLowerCase()}.</p>
    {/if}
  </div>

  <!-- Footer info grid -->
  <div class="mt-4 grid grid-cols-3 footer-grid">
    <div class="text-center py-4 px-2 footer-section">
      <span class="block text-sm font-semibold footer-label mb-1">Request number:</span>
      <span class="block text-sm footer-value">{request.id.slice(0, 6).toUpperCase()}</span>
    </div>
    <div class="text-center py-4 px-2 footer-section">
      <span class="block text-sm font-semibold footer-label mb-1">Last updated:</span>
      <span class="block text-sm footer-value">{longNumericTime(request.updatedAt)}</span>
    </div>
    <div class="text-center py-4 px-2 footer-section">
      <span class="block text-sm font-semibold footer-label mb-1">Waiting on:</span>
      <span class="block text-sm footer-value">{statusInfo.waitingOn}</span>
    </div>
  </div>
</Card>
</div>

<style>
  .app-request-card {
    display: contents;
  }
  .app-request-card :global(.card-header .bx--overflow-menu) {
    background-color: var(--btn-secondary);
    box-shadow: inset 0 0 0 2px var(--btn-secondary-color), inset 0 0 0 2px var(--cds-background, #ffffff);
  }
  .app-request-card :global(.card-header .bx--overflow-menu .bx--overflow-menu__icon) {
    fill: var(--btn-secondary-color);
  }
  .app-request-card :global(.card-header .bx--overflow-menu:hover) {
    background-color: var(--btn-secondary--hover);
  }
  .app-request-card :global(.card-header .bx--overflow-menu:active),
  .app-request-card :global(.card-header .bx--overflow-menu.bx--overflow-menu--open) {
    background-color: var(--btn-secondary--active);
    box-shadow: inset 0 0 0 2px var(--btn-secondary-color), inset 0 0 0 2px var(--cds-background, #ffffff);
  }
  .app-request-card :global(.card-header .bx--overflow-menu:focus) {
    box-shadow: inset 0 0 0 2px var(--cds-focus, #0f62fe), inset 0 0 0 2px var(--cds-background, #ffffff);
  }

  /* Global styles for external component overrides */
  :global(.tagwrap .tag-set > *) {
    max-width: 100% !important;
  }

  .benefits-subtitle {
    color: var(--cds-text-secondary);
  }

  .program-status {
    background-color: var(--cds-layer-01);
  }

  .footer-grid {
    background-color: var(--cds-layer-01);
  }

  .footer-section {
    border-right: 1px solid var(--cds-border-inverse);

  }
  .footer-section:last-child {
    border-right: none;
  }

  .footer-label {
    color: var(--cds-text-primary);
  }

  .footer-value {
    color: var(--cds-text-primary);
  }
</style>
