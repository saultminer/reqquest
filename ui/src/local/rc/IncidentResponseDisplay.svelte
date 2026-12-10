<script lang="ts">
  import type { IncidentResponse } from './types'

  export let data: IncidentResponse
</script>
<p class="text-xs">Have you been part of an on-call or production incident response?</p>
<p>{data?.handledIncidents ? 'Yes' : 'No'}</p>
{#if data?.handledIncidents}
  <p class="text-xs">Describe an incident you helped resolve and your part in it.</p>
  <p>{data?.describeIncident}</p>
{/if}
