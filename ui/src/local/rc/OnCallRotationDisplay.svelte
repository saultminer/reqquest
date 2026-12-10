<script lang="ts">
  import type { OnCallRotation } from './types'

  export let data: OnCallRotation
</script>
<p class="text-xs">Would you join the team's on-call rotation?</p>
<p>{data?.joinRotation ? 'Yes' : 'No'}</p>
