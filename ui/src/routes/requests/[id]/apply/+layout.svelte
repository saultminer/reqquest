<script lang="ts">
  import { ErrorPage, ProgressNav, type RootStepItem, type StepItem } from '@txstate-mws/carbon-svelte'
  import { setContext } from 'svelte'
  import { writable } from 'svelte/store'
  import { resolve } from '$app/paths'
  import { page } from '$app/stores'
  import { applyNavStructure } from '$internal'
  import { enumRequirementType } from '@reqquest/ui'
  import type { LayoutData } from './$types'

  export let data: LayoutData
  $: ({ appRequestForExport, prequalPrompts, postqualPrompts, applicationsForNav } = data)

  function getNavItems (..._: any[]) {
    const navItems: RootStepItem[] = []
    let nextHref: string | undefined
    let prevHref: string | undefined
    let foundCurrent = false
    let lastprompt: string | undefined
    const structure = applyNavStructure({ prequalPrompts, postqualPrompts, applicationsForNav })
    for (const prompt of structure.prequal) {
      if (foundCurrent) {
        nextHref = resolve(`/requests/${appRequestForExport.id}/apply/${prompt.id}`)
        foundCurrent = false
      } else if ($page.params.promptId === prompt.id) {
        foundCurrent = true
        if (lastprompt) prevHref = resolve(`/requests/${appRequestForExport.id}/apply/${lastprompt}`)
      }
      lastprompt = prompt.id
      navItems.push({
        id: `prompt${prompt.id}`,
        label: prompt.navTitle,
        href: resolve(`/requests/${appRequestForExport.id}/apply/${prompt.id}`),
        type: $page.params.promptId === prompt.id
          ? 'current'          
          : prompt.answered && !prompt.invalidated
            ? 'complete' 
            : prompt.answered && prompt.invalidated
              ? 'warning'
              : 'available',
        substeps: []
      })
    }
    const outstandingPrequal = structure.outstandingPrequal
    if (outstandingPrequal) {
      nextHref = resolve(`/requests/${appRequestForExport.id}/apply/${outstandingPrequal.id}`)
    } else {
      if (foundCurrent) nextHref = resolve(`/requests/${appRequestForExport.id}/apply/programs`)
      foundCurrent = false
      if ($page.route.id === '/requests/[id]/apply/programs') {
        const promptsUnderPrograms = applicationsForNav
          .flatMap(app => app.requirements.filter(r => r.type === enumRequirementType.QUALIFICATION))
          .flatMap(r => r.prompts)
          .filter(r => !r.optOut)
        const qualFinished = promptsUnderPrograms.every(p => p.answered && !p.invalidated)
        const postFinished = postqualPrompts.every(p => p.answered && !p.invalidated)
        if (!qualFinished) {
          const prompt = promptsUnderPrograms.find(p => !p.answered || p.invalidated)
          nextHref = resolve(`/requests/${appRequestForExport.id}/apply/${prompt!.id}`)
        } else if (!postFinished) {
          const prompt = postqualPrompts.find(p => !p.answered || p.invalidated)
          nextHref = resolve(`/requests/${appRequestForExport.id}/apply/${prompt!.id}`)
        } else {
          nextHref = resolve(`/requests/${appRequestForExport.id}/apply/review`)
        }
        if (lastprompt) {
          prevHref = resolve(`/requests/${appRequestForExport.id}/apply/${lastprompt}`)
        }
      }
      const programReview: RootStepItem = {
        id: 'programs',
        label: 'Program review',
        href: resolve(`/requests/${appRequestForExport.id}/apply/programs`),
        type: $page.route.id === '/requests/[id]/apply/programs' ? 'current' : 'available',
        substeps: []
      }
      navItems.push(programReview)
      let pastProgramReview = false
      for (const { application, prompts } of structure.applications) {
        const substeps: StepItem[] = []
        lastprompt = undefined
        for (const prompt of prompts) {
          if (foundCurrent) {
            nextHref = resolve(`/requests/${appRequestForExport.id}/apply/${prompt.id}`)
            foundCurrent = false
          }
          if ($page.params.promptId === prompt.id) {
            pastProgramReview = true
            foundCurrent = true
            if (lastprompt) prevHref = resolve(`/requests/${appRequestForExport.id}/apply/${lastprompt}`)
            else prevHref = resolve(`/requests/${appRequestForExport.id}/apply/programs`)
          }
          lastprompt = prompt.id
          substeps.push({
            id: `prompt${prompt.id}`,
            label: prompt.navTitle,
            href: resolve(`/requests/${appRequestForExport.id}/apply/${prompt.id}`),
            type: $page.params.promptId === prompt.id
              ? 'current'          
              : prompt.answered && !prompt.invalidated
                ? 'complete' 
                : prompt.answered && prompt.invalidated
                  ? 'warning'
                  : 'available'
          })
        }
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- it can definitely be both true and false, typescript is doing something crazy
        if (foundCurrent) {
          nextHref = resolve(`/requests/${appRequestForExport.id}/apply/programs`)
          foundCurrent = false
        }
       if (substeps.length > 0) {
          navItems.push({
            id: `application${application.id}`,
            label: application.navTitle,
            href: substeps[0].href,
            type: substeps.some(s => s.type === 'warning')
              ? 'warning'
              : substeps.some(s => s.type === 'current')
                ? 'current'
                : substeps.every(s => s.type === 'complete')
                  ? 'complete'
                  : 'available',
            substeps
          })
        }
      }
      lastprompt = undefined
      for (const prompt of structure.postqual) {
        if (foundCurrent) {
          nextHref = resolve(`/requests/${appRequestForExport.id}/apply/${prompt.id}`)
          foundCurrent = false
        }
        if ($page.params.promptId === prompt.id) {
          pastProgramReview = true
          foundCurrent = true
          if (lastprompt) prevHref = resolve(`/requests/${appRequestForExport.id}/apply/${lastprompt}`)
          else prevHref = resolve(`/requests/${appRequestForExport.id}/apply/programs`)
        }
        lastprompt = prompt.id
        navItems.push({
          id: `prompt${prompt.id}`,
          label: prompt.navTitle,
          href: resolve(`/requests/${appRequestForExport.id}/apply/${prompt.id}`),
          type: $page.params.promptId === prompt.id
            ? 'current'
            : prompt.answered && !prompt.invalidated ? 'complete' : 'available',
          substeps: []
        })
      }
      if ($page.route.id === '/requests/[id]/apply/review') pastProgramReview = true
      navItems.push({
        id: 'review',
        label: 'Review submission',
        href: resolve(`/requests/${appRequestForExport.id}/apply/review`),
        type: $page.route.id === '/requests/[id]/apply/review' ? 'current' : 'available',
        substeps: []
      })
      if (pastProgramReview) programReview.type = 'complete'
    }
    nextHref ??= resolve(`/requests/${appRequestForExport.id}/apply/review`)
    return { navItems, nextHref, prevHref }
  }
  $: ({ navItems, nextHref, prevHref } = getNavItems(appRequestForExport, prequalPrompts, $page))
  $: notInNavigation = !navItems.some(item => item.type === 'current' || item.substeps.some(s => s.type === 'current'))
  const nextHrefStore = writable({ nextHref, prevHref })
  $: nextHrefStore.set({ nextHref, prevHref })
  setContext('nextHref', nextHrefStore)
</script>

<ProgressNav steps={navItems}>
  {#if notInNavigation}
    <ErrorPage error={{ status: 404, message: 'Not Found' }} />
  {:else}
    <slot />
  {/if}
</ProgressNav>
