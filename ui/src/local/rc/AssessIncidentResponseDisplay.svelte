<script lang="ts">
  import { booleanToWord } from '$internal'
  export let data
</script>
<p class="text-xs">Does the applicant's incident response answer match our records?</p>
<p>{booleanToWord(data?.incidentsCredible)}</p>
<p class="text-xs">Could the incident tools the applicant listed be verified?</p>
<p>{booleanToWord(data?.toolsVerified)}</p>
{#if data?.notes}
  <p class="text-xs">Notes</p>
  <p>{data.notes}</p>
{/if}
