<script lang="ts">
  import { OverflowMenu, OverflowMenuItem } from "carbon-components-svelte"
  import { Search } from "carbon-icons-svelte";
</script>


<OverflowMenu icon={Search} class='bx--header__action' flipped>
  <Search slot='menu' size={20} color='white'/>
  <OverflowMenuItem text="Manage credentials" />
  <OverflowMenuItem
    href="https://cloud.ibm.com/docs/api-gateway/"
    target="_blank"
    text="API documentation"
  />
</OverflowMenu>