<script lang="ts">
  import { Panel } from '@txstate-mws/carbon-svelte'
  import { Button } from 'carbon-components-svelte'
  import { createEventDispatcher } from 'svelte'
  import { programCompletionText, type ProgramCompletionState } from '../appreq-utils.js'

  /** the program's title, e.g. "Post 9/11 GI Bill" */
  export let title: string
  /** where the program stands; the caller decides, since what finishes a program depends on whether it has open non-blocking workflow */
  export let state: ProgramCompletionState
  /** the current user may finish the program now; "Complete program" is disabled without it */
  export let canComplete = false
  /** the current user may undo the completion; "Edit program" only shows with it */
  export let canReopen = false
  /** how many required answers are still outstanding, shown while the program is not ready */
  export let requiredCount = 0
  // questions that hold this program back but are answered on another program, grouped by that program.
  export let blockers: { programTitle?: string, ineligible?: boolean, questions: { title: string, href?: string }[] }[] = []

  /** the sentence saying answers the applicant has to correct hold this program, shown while it is not ready */
  export let correctionsText = ''

  /** the reopen button's wording; the caller changes it while a reopen is waiting on other programs */
  export let reopenLabel = 'Edit program'
  /** shown while a reopen is waiting: what it is waiting on. Empty otherwise. */
  export let pendingText = ''
  /** the programs a waiting reopen is waiting on, for those the reviewer may open */
  export let pendingLinks: { title: string, href: string }[] = []

  const dispatch = createEventDispatcher<{ complete: undefined, reopen: undefined }>()

  $: shownBlockers = state === 'notready' ? blockers.filter(group => group.questions.length) : []
  $: shownCorrections = state === 'notready' ? correctionsText : ''
  $: ({ heading, detail } = programCompletionText(title, state, requiredCount, shownBlockers.length > 0 || !!shownCorrections))
</script>

<Panel title="Complete program tasks">
  <p class="completion-intro">You can complete this program once all required questions are answered and any dependencies on other programs are resolved.</p>
  <div class="completion-status {state}" class:has-blockers={shownBlockers.length > 0} role="status">
    <div class="completion-text">
      <p class="completion-heading">{heading}</p>
      {#if detail}<p class="completion-detail">{detail}</p>{/if}
      {#if shownCorrections}<p class="completion-detail">{shownCorrections}</p>{/if}
      {#if state === 'complete' && pendingText}
        <p class="completion-detail completion-pending">
          {pendingText}
          {#each pendingLinks as link (link.href)}
            <a class="bx--link" href={link.href}>Open {link.title}</a>
          {/each}
        </p>
      {/if}
      {#each shownBlockers as group (group.programTitle ?? '')}
        <div class="completion-blockers">
          {#if group.programTitle}
            <p>Program &ldquo;{group.programTitle}&rdquo;{group.ineligible ? ' (ineligible)' : ''} has {group.questions.length} shared {group.questions.length === 1 ? 'question' : 'questions'}:</p>
          {:else}
            <p>{group.questions.length === 1 ? 'Another shared question:' : 'Other shared questions:'}</p>
          {/if}
          <ul>
            {#each group.questions as question (question.title)}
              <li>
                {#if question.href}
                  <a class="bx--link" href={question.href}>&ldquo;{question.title}&rdquo;</a>
                {:else}
                  &ldquo;{question.title}&rdquo;
                {/if}
                {#if !group.programTitle}
                  <div class="completion-blocker-note">This question is answered on a program you don't have access to, or one that isn't part of this request. Another reviewer or an administrator will need to answer it.</div>
                {/if}
              </li>
            {/each}
          </ul>
          <p class="completion-blockers-tail">must be answered to complete this program.</p>
        </div>
      {/each}
    </div>
    {#if state === 'complete'}
      {#if canReopen}
        <Button kind="secondary" on:click={() => dispatch('reopen')}>{reopenLabel}</Button>
      {/if}
    {:else}
      <Button disabled={state !== 'ready' || !canComplete} on:click={() => dispatch('complete')}>Complete program</Button>
    {/if}
  </div>
</Panel>

<style>
  .completion-intro {
    max-width: 60ch;
    margin-bottom: 0.75rem;
  }
  .completion-status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    padding: 0.5rem 0.5rem 0.5rem 0.75rem;
    min-height: 4rem;
    border: 1px solid;
  }
  .completion-status.notready {
    background-color: var(--cds-notification-background-error, #fff1f1);
    border-color: var(--cds-support-error, #ff8389);
  }
  .completion-status.ready {
    background-color: var(--cds-notification-background-info, #edf5ff);
    border-color: var(--cds-support-info, #78a9ff);
  }
  .completion-status.complete {
    background-color: var(--cds-notification-background-success, #defbe6);
    border-color: var(--cds-support-success, #42be65);
  }
  .completion-status.has-blockers {
    align-items: flex-end;
  }
  .completion-blockers {
    margin-top: 1rem;
    font-size: 0.875rem;
    color: var(--cds-text-secondary, #525252);
  }
  .completion-blockers ul {
    list-style: disc;
    margin-left: 1.5rem;
  }
  .completion-blockers li {
    margin-top: 0.125rem;
  }
  .completion-blockers :global(a.bx--link) {
    font-size: inherit;
    text-decoration: underline;
  }
  .completion-blockers-tail {
    margin-left: 1.5rem;
  }
  .completion-blocker-note {
    font-size: 0.75rem;
  }
  .completion-text {
    flex: 1 1 16rem;
    min-width: 0;
  }
  .completion-heading {
    font-weight: 600;
  }
  .completion-detail {
    font-size: 0.75rem;
    color: var(--cds-text-secondary, #525252);
  }
  .completion-pending :global(a.bx--link) {
    font-size: inherit;
    text-decoration: underline;
    margin-left: 0.5rem;
  }
</style>
