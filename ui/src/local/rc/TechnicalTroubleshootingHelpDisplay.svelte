<script lang="ts">
  import type { TechnicalTroubleshootingHelp } from './types'

  export let data: TechnicalTroubleshootingHelp
</script>
<p class="text-xs">Who helped you, and what did they contribute to resolving the issue?</p>
<p>{data?.describeHelp}</p>
