import { beforeNavigate } from '$app/navigation'
import { updated } from '$app/stores'
import { onDestroy } from 'svelte'
import { get } from 'svelte/store'

export function reloadOnNewVersion () {
  beforeNavigate(({ willUnload, to }) => {
    if (get(updated) && !willUnload && to?.url) location.href = to.url.href
  })

  const checkWhenVisible = () => {
    if (document.visibilityState === 'visible') updated.check().catch(() => {})
  }
  document.addEventListener('visibilitychange', checkWhenVisible)
  onDestroy(() => document.removeEventListener('visibilitychange', checkWhenVisible))
}
