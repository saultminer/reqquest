<script lang="ts">
  import { FieldRadio, FieldTextArea } from '@txstate-mws/carbon-svelte'
</script>

<FieldRadio boolean path="incidentsCredible" legendText="Does the applicant's incident response answer match our records? (No sends it back to the applicant as a correction.)" items={[{ label: 'Yes', value: true }, { label: 'No', value: false }]} />
<FieldRadio boolean path="toolsVerified" legendText="Could the incident tools the applicant listed be verified? (No needs the request returned to the applicant, because another requirement also uses that answer.)" items={[{ label: 'Yes', value: true }, { label: 'No', value: false }]} />
<FieldTextArea path="notes" labelText="Notes" />
