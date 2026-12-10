<script lang="ts">
  import { TagSet } from '@txstate-mws/carbon-svelte'
  import { Button, InlineNotification } from 'carbon-components-svelte'
  import { resolve } from '$app/paths'
  import { longNumericTime, type CorrectionItem } from '$internal'
  import { uiRegistry } from '$local'
  import type { PageData } from './$types'

  export let data: PageData
  $: ({ corrections, correctionsRequest } = data)
  const appRequestWord = uiRegistry.getWord('appRequest').toLowerCase()

  const kindInfo: Record<CorrectionItem['kind'], { tag: string, type: 'magenta' | 'purple' | 'teal', button: string }> = {
    correct: { tag: 'Needs correction', type: 'magenta', button: 'Make correction' },
    confirm: { tag: 'Needs confirmation', type: 'purple', button: 'Review answer' },
    answer: { tag: 'Needs an answer', type: 'teal', button: 'Answer' }
  }
</script>

<div class="corrections flow max-w-screen-md mx-auto pt-10 px-6">
  <h2 class="font-bold text-2xl leading-normal text-center">Corrections requested</h2>
  {#if corrections.length}
    <p class="text-center">
      Your {appRequestWord} for {correctionsRequest.periodName} is still being reviewed. The reviewer has asked you to update the
      {corrections.length === 1 ? 'item' : 'items'} below{correctionsRequest.requestedAt ? ` (requested ${longNumericTime(correctionsRequest.requestedAt)})` : ''}.
      Everything else stays as you submitted it, and you do not need to submit again.
    </p>
    <p class="text-center corrections-note">Each answer can be saved once. Changing an answer may add a follow-up question to this list.</p>
    <ul class="correction-list">
      {#each corrections as item (item.key)}
        <li class="correction-item">
          <div class="correction-head">
            <span class="font-medium">{item.title}</span>
            <TagSet tags={[{ label: kindInfo[item.kind].tag, type: kindInfo[item.kind].type }]} />
          </div>
          {#if item.reason}<p class="correction-reason text-sm">{item.reason}</p>{/if}
          <p class="correction-programs text-sm">Affects: {item.programs.join(', ')}</p>
          <Button size="small" href={resolve(`/requests/${correctionsRequest.id}/corrections/${item.id}`)}>{kindInfo[item.kind].button}</Button>
        </li>
      {/each}
    </ul>
  {:else}
    <InlineNotification kind="success" lowContrast hideCloseButton title="Nothing left to correct."
      subtitle={`Your ${appRequestWord} is back with the reviewer. You will be contacted if anything else is needed.`} />
  {/if}
  <div class="flex justify-center">
    <Button kind="ghost" href={resolve('/dashboards/applicant')}>Back to dashboard</Button>
  </div>
</div>

<style>
  .correction-list {
    list-style: none;
    padding: 0;
  }
  .correction-item {
    background-color: var(--cds-ui-01);
    padding: 1rem;
    margin-bottom: 1rem;
  }
  .correction-head {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }
  .correction-reason {
    margin: 0.5rem 0 0;
  }
  .correction-programs, .corrections-note {
    color: var(--cds-text-02);
  }
  .correction-programs {
    margin: 0.25rem 0 0.75rem;
  }
</style>
