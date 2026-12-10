<script lang="ts">
  import { FieldRadio, FieldTextArea } from '@txstate-mws/carbon-svelte'
  import type { IncidentResponse } from './types.js'
  export let gatheredConfigData
  export let data: Partial<IncidentResponse>
</script>

<FieldRadio boolean path="handledIncidents" legendText="Have you been part of an on-call or production incident response?" items={[{ label: 'Yes', value: true }, { label: 'No', value: false }]} />
{#if data?.handledIncidents}
  <FieldTextArea path="describeIncident" labelText="Describe an incident you helped resolve and your part in it." />
{/if}
