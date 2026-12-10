<script lang="ts">
  import { PUBLIC_ENVIRONMENT } from '$env/static/public'
  import { AiAssistantDialog, api, reloadOnNewVersion } from '$internal'
  import { UIShell, ErrorPage } from '@txstate-mws/carbon-svelte'
  import { unifiedAuth } from '@txstate-mws/sveltekit-utils'
  import Dashboard from 'carbon-icons-svelte/lib/Dashboard.svelte'
  import DocumentMultiple_01 from 'carbon-icons-svelte/lib/DocumentMultiple_01.svelte'
  import Settings from 'carbon-icons-svelte/lib/Settings.svelte'
  import Time from 'carbon-icons-svelte/lib/Time.svelte'
  import type { LayoutData } from './$types.js'
  import { uiRegistry } from '$local'
  import { invalidateAll } from '$app/navigation'
  import '../app.css'

  api.recordNavigations()
  reloadOnNewVersion()

  export let data: LayoutData
  $: ({ access, layoutError, canImpersonate } = data)
  // shown only when the API says the guide is being served; the UI has no switch of its own
  const aiAssistantLabel = uiRegistry.config.aiAssistantMenuLabel ?? 'Ask an AI assistant'
  let aiAssistantOpen = false
  $: aiAssistantLinks = access?.applicantGuide && access.viewApplicantDashboard ? [{ label: aiAssistantLabel, onClick: () => { aiAssistantOpen = true } }] : []
  const userProfileName = [access?.user?.fullname.slice(0, access?.user?.fullname.indexOf(' ')), access?.user?.fullname.slice(access?.user?.fullname.indexOf(' ') + 1)]
</script>

<UIShell appName={uiRegistry.config.appName} reverseWeights={!!PUBLIC_ENVIRONMENT} companyName={PUBLIC_ENVIRONMENT || 'TXST'} overlayText={PUBLIC_ENVIRONMENT} navRoot={{
  title: uiRegistry.config.appName,
  hideFromSideNav: true,
  routeId: '/',
  children: [
    {
      title: uiRegistry.config.applicantDashboardTitle ?? 'Applicant Dashboard',
      navTitle: uiRegistry.config.applicantDashboardNavTitle ?? uiRegistry.config.applicantDashboardTitle ?? 'Applicant',
      group: 'Dashboards',
      hideFromSideNav: !access?.viewApplicantDashboard,
      icon: Dashboard,
      routeId: '/dashboards/applicant',
      children: [{
        title: uiRegistry.getWord('appRequest'),
        routeId: '/requests/[id]/apply',
        children: [{
          title: 'Review Your Submission',
          routeId: '/requests/[id]/apply/review'
        }, {
          title: 'Program review',
          routeId: '/requests/[id]/apply/programs'
        }, {
          routeId: '/requests/[id]/apply/[promptId]',
          title: page => page.data.promptsById?.[page.params.promptId ?? '']?.navTitle ?? 'Unknown Prompt'
        }]
      }, {
        title: 'Corrections requested',
        routeId: '/requests/[id]/corrections',
        children: [{
          routeId: '/requests/[id]/corrections/[promptId]',
          title: page => page.data.correctionsById?.[page.params.promptId ?? '']?.title ?? 'Correction'
        }]
      }]
    },
    {
      title: 'Reviewer',
      group: 'Dashboards',
      hideFromSideNav: !access?.viewReviewerInterface,
      icon: Dashboard,
      routeId: '/dashboards/reviewer'
    },
    {
      title: uiRegistry.getPlural('appRequest'),
      group: 'Administration',
      hideFromSideNav: !access?.viewAppRequestList,
      icon: DocumentMultiple_01,
      routeId: '/requests',
      children: [{
        title: $page => $page.data.basicRequestData ? `${$page.data.basicRequestData.applicant.fullname} (${$page.data.basicRequestData.period.name})` : 'Unknown Request',
        routeId: '/requests/[id]',
        children: [{
          title: `Review ${uiRegistry.getWord('appRequest')}`,
          routeId: '/requests/[id]/approve',
          children: [{
            title: 'Activity Log',
            routeId: '/requests/[id]/approve/activity'
          }]
        }]
      }]
    },
    {
      title: 'Admin Settings',
      group: 'Administration',
      hideFromSideNav: !access?.viewRoleManagement,
      icon: Settings,
      routeId: '/roles',
      children: [{
        title: $page => `Role: ${$page.data.role.name}`,
        routeId: '/roles/[id]'
      }, {
        title: 'Users',
        routeId: '/roles/users'
      }]
    },
    {
      title: `Manage ${uiRegistry.getPlural('period')}`,
      group: 'Administration',
      hideFromSideNav: !access?.viewPeriodManagement,
      icon: Time,
      routeId: '/periods',
      children: [
        {
          title: `Configure ${uiRegistry.getWord('period')}`,
          routeId: '/periods/[id]/configure'
        }
      ]
    },
    {
      title: 'Manage Announcement',
      group: 'Administration',
      hideFromSideNav: !access?.viewAnnouncementManagement,
      icon: Time,
      routeId: '/announcement'
    },
    ...(uiRegistry.config.extraNavItems ?? [])
  ]
}}
profilelinks={[...aiAssistantLinks, ...(uiRegistry.config.profileLinks ?? []), { label: 'Logout', onClick: () => unifiedAuth.logout(api) }]}
userProfile={{firstName: userProfileName?.[0] ?? access?.user?.login ?? '', lastName: userProfileName?.[1] ?? ''}}
impersonate={{
  canImpersonate: !!canImpersonate && !!uiRegistry.config.userLookup, // only show impersonation option if user has permission and userLookup function is provided
  userLookup: async (login) => (uiRegistry.config.userLookup) ? await uiRegistry.config.userLookup(login) : undefined, // use the userLookup function from the registry to find the user profile based on login
  impersonate: async (login) => {
    if (!login) return
    await unifiedAuth.impersonate(api, login)
    invalidateAll()
  },
  endImpersonate: async () => {
    unifiedAuth.exitImpersonation(api)
    await invalidateAll()
  },
  isImpersonating: unifiedAuth.getImpersonationStatus(api).isImpersonating
}}
>
  <svelte:fragment slot="search">
    {#if uiRegistry.config.slots?.headerSearch}
      <svelte:component this={uiRegistry.config.slots.headerSearch} {access} {api} />
    {/if}
  </svelte:fragment>
  {#if layoutError}
    <ErrorPage error={layoutError} />
  {:else}
    <slot />
  {/if}
</UIShell>
{#if aiAssistantLinks.length}
  <AiAssistantDialog bind:open={aiAssistantOpen} title={aiAssistantLabel} appName={uiRegistry.config.appName} />
{/if}
