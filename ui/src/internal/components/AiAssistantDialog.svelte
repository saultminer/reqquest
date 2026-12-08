<script lang="ts">
  import { PUBLIC_API_BASE } from '$env/static/public'
  import { toasts } from '@txstate-mws/svelte-components'
  import { Modal } from 'carbon-components-svelte'

  /**
   * Hands the applicant a prompt that points their own AI assistant at the applicant guide.
   * Nothing here names an assistant: copying works with any of them, and sharing (where the
   * browser offers it) lets the applicant pick the app.
   */
  export let open = false
  export let title: string
  export let appName: string

  // the API's own address rather than this origin's redirect to it: assistants fetch more reliably without a cross-origin hop
  $: guideUrl = new URL(PUBLIC_API_BASE.replace(/\/$/, '') + '/help/applicant-guide.md', location.origin).href
  $: prompt = `I am applying through "${appName}" and need help with my application. Before answering, read this guide and follow the instructions at the top of it: ${guideUrl}\n\nMy question: `
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  async function copy () {
    try {
      await navigator.clipboard.writeText(prompt)
      toasts.add({ type: 'success', title: 'Copied', message: 'Paste it into your AI assistant and add your question.' })
      open = false
    } catch {
      toasts.add({ type: 'error', title: 'Could not copy', message: 'Select the text and copy it yourself.' })
    }
  }

  async function share () {
    try {
      await navigator.share({ text: prompt })
      open = false
    } catch {
      // the applicant dismissed the share sheet; leave the dialog open
    }
  }
</script>

<Modal
  bind:open
  modalHeading={title}
  primaryButtonText="Copy prompt"
  secondaryButtonText={canShare ? 'Share…' : ''}
  size="sm"
  on:click:button--secondary={share}
  on:submit={copy}>
  <p class="ai-assistant-intro">An AI assistant of your choice can read a guide to this application and help you understand a question or what to do next. Start a conversation with it using the text below, then add your question.</p>
  <p class="ai-assistant-intro">The assistant cannot see your application or your answers, so tell it what your screen shows. Do not share anything you would not want it to keep.</p>
  <textarea class="ai-assistant-prompt" readonly rows="6" aria-label="Text to give your AI assistant" value={prompt} on:focus={e => e.currentTarget.select()}></textarea>
</Modal>

<style>
  .ai-assistant-intro {
    margin-bottom: var(--cds-spacing-05, 1rem);
  }
  .ai-assistant-prompt {
    width: 100%;
    padding: var(--cds-spacing-03, 0.5rem);
    font-family: var(--cds-code-01-font-family, monospace);
    font-size: var(--cds-code-01-font-size, 0.75rem);
    color: var(--cds-text-01);
    background: var(--cds-field-01);
    border: 1px solid var(--cds-ui-04);
    resize: vertical;
  }
</style>
