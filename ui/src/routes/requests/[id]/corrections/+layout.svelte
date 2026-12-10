<script lang="ts">
  import { setContext } from 'svelte'
  import { writable } from 'svelte/store'
  import { resolve } from '$app/paths'
  import type { LayoutData } from './$types'

  export let data: LayoutData

  // ApplicantPromptPage reads its Back and Continue destinations from this context. Every correction
  // returns to the list, which shows what is left - saving one answer can add or remove others.
  $: listHref = resolve(`/requests/${data.correctionsRequest.id}/corrections`)
  const nextHrefStore = writable({ nextHref: resolve(`/requests/${data.correctionsRequest.id}/corrections`), prevHref: resolve(`/requests/${data.correctionsRequest.id}/corrections`) as string | undefined })
  $: nextHrefStore.set({ nextHref: listHref, prevHref: listHref })
  setContext('nextHref', nextHrefStore)
</script>

<slot />
