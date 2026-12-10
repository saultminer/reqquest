<script lang="ts">
  /**
   * Tells a reviewer where targeted corrections stand on a request that is still in review: what is
   * waiting on the applicant once corrections are released, or that corrections exist and have not
   * been sent yet. It lists every program's prompts because the reviewer screen loads one program
   * at a time and an unanswered follow-up in another program still holds the request.
   */
  import { InlineNotification } from 'carbon-components-svelte'
  import type { BasicRequestData } from '../api.js'
  import { DEFAULT_INVALIDATED_REASON } from '../status-utils.js'
  import { longNumericTime } from '../util.js'

  export let basicRequestData: NonNullable<BasicRequestData>

  const stateLabels = {
    NOT_CORRECTED: 'not corrected yet',
    UNANSWERED: 'follow-up question not answered yet',
    NEEDS_CONFIRMATION: 'earlier answer not confirmed yet',
    NEEDS_RETURN: 'needs the request returned to the applicant'
  }

  $: outstanding = basicRequestData.correctionsOutstanding
  $: released = basicRequestData.correctionsRequestedAt != null
  $: lastSave = basicRequestData.correctionsLastApplicantSaveAt
  $: needsReturn = outstanding.filter(item => item.state === 'NEEDS_RETURN')
  $: unsent = !released && outstanding.length > 0 && basicRequestData.applicableActions.requestCorrections
</script>

{#if released}
  <InlineNotification class="corrections-outstanding" kind="info" lowContrast hideCloseButton title="Waiting on the applicant for corrections">
    <div class="corrections-outstanding-detail">
      <div>
        Requested {longNumericTime(basicRequestData.correctionsRequestedAt!)}.
        {lastSave ? `The applicant last saved a correction ${longNumericTime(lastSave)}.` : 'The applicant has not saved anything yet.'}
      </div>
      {#each outstanding as item (item.promptKey)}
        <div class="corrections-outstanding-item">
          {item.title}: {stateLabels[item.state]}{item.state === 'NOT_CORRECTED' ? ` (${item.reason ?? DEFAULT_INVALIDATED_REASON})` : ''}. Holding: {item.programsHeld.join(', ')}.
        </div>
      {/each}
      <div>These programs cannot finish review until the applicant responds. You can keep reviewing everything else.</div>
    </div>
  </InlineNotification>
{:else if needsReturn.length}
  <InlineNotification class="corrections-outstanding" kind="warning" lowContrast hideCloseButton title="Return to applicant required">
    <div class="corrections-outstanding-detail">
      {#each needsReturn as item (item.promptKey)}
        <div class="corrections-outstanding-item">{item.title}. Holding: {item.programsHeld.join(', ')}.</div>
      {/each}
      <div>{needsReturn.length === 1 ? 'This answer is' : 'These answers are'} used by more than one requirement, so {needsReturn.length === 1 ? 'it' : 'they'} cannot be sent as a targeted correction. Choose "Return to applicant" under actions to have the applicant change {needsReturn.length === 1 ? 'it' : 'them'}.</div>
    </div>
  </InlineNotification>
{:else if unsent}
  <InlineNotification class="corrections-outstanding" kind="warning" lowContrast hideCloseButton title="Corrections have not been sent to the applicant">
    <div class="corrections-outstanding-detail">
      {#each outstanding as item (item.promptKey)}
        <div class="corrections-outstanding-item">{item.title}. Holding: {item.programsHeld.join(', ')}.</div>
      {/each}
      <div>Choose "Request corrections from applicant" under actions when you are ready. The applicant will be able to change only these answers, and the request stays in review.</div>
    </div>
  </InlineNotification>
{/if}

<style>
  :global(.corrections-outstanding) {
    max-width: none;
    margin-top: 0;
  }
  /* the notification lays its text out in a wrapping row; the details take a row of their own under the title */
  .corrections-outstanding-detail {
    flex-basis: 100%;
    font-size: 0.875rem;
    line-height: 1.4;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin-top: 0.25rem;
  }
</style>
