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
    NEEDS_CONFIRMATION: 'earlier answer not confirmed yet'
  }

  $: outstanding = basicRequestData.correctionsOutstanding
  $: released = basicRequestData.correctionsRequestedAt != null
  $: lastSave = basicRequestData.correctionsLastApplicantSaveAt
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
  .corrections-outstanding-detail {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin-top: 0.25rem;
  }
</style>
