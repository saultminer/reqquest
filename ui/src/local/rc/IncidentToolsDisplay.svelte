<script lang="ts">
  import type { IncidentTools } from './types'

  export let data: IncidentTools
</script>
<p class="text-xs">Which incident, alerting, or monitoring tools have you used?</p>
<p>{data?.tools}</p>
