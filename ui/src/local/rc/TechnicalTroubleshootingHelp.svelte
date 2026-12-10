<script lang="ts">
  import { FieldTextArea } from '@txstate-mws/carbon-svelte'
  import type { TechnicalTroubleshootingHelp } from './types.js'
  export let gatheredConfigData
  export let data: Partial<TechnicalTroubleshootingHelp>
</script>

<FieldTextArea path='describeHelp' labelText='Who helped you, and what did they contribute to resolving the issue?' />
