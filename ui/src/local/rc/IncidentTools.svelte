<script lang="ts">
  import { FieldTextArea } from '@txstate-mws/carbon-svelte'
  import type { IncidentTools } from './types.js'
  export let gatheredConfigData
  export let data: Partial<IncidentTools>
</script>

<FieldTextArea path="tools" labelText="Which incident, alerting, or monitoring tools have you used?" />
