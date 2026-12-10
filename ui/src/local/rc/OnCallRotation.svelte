<script lang="ts">
  import { FieldRadio } from '@txstate-mws/carbon-svelte'
  import type { OnCallRotation } from './types.js'
  export let gatheredConfigData
  export let data: Partial<OnCallRotation>
</script>

<FieldRadio boolean path="joinRotation" legendText="Would you join the team's on-call rotation?" items={[{ label: 'Yes', value: true }, { label: 'No', value: false }]} />
