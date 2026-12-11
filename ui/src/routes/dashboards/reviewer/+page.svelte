<script lang="ts">
  import { ColumnList, FieldCheckbox, FieldDate, FieldMultiselect, FilterUI, Pagination, IntroPanel } from '@txstate-mws/carbon-svelte'
  import { Field } from '@txstate-mws/svelte-forms'
  import { Tile } from 'carbon-components-svelte'
  import DocExport from 'carbon-icons-svelte/lib/DocumentExport.svelte'
  import View from 'carbon-icons-svelte/lib/View.svelte'
  import { DateTime, Duration } from 'luxon'
  import { tick } from 'svelte'
  import { pluralize, toQuery } from 'txstate-utils'
  import { goto } from '$app/navigation'
  import { resolve } from '$app/paths'
  import { api, FieldNestedMultiselect, getProgramStatusFilterItems, getReviewerStatusTags, ProgramStatusCell, twoLineDateHtml } from '$internal'
  import type { PageData } from './$types'
  import { uiRegistry } from '$local'
  import { _inReviewStatuses, _reviewCompleteStatuses, _reviewPendingStatuses } from './+page.js'

  export let data: PageData
  $: ({ appRequests, totalItems, appRequestIndexes, filters, tabCounts, filteredTabCounts, applicantCounts, avgDecisionSeconds, viewMetrics, programs, periods } = data)

  // tab labels carry the count of requests in that stage: "(x)" normally, "(y of x)" when search or other filters narrow it
  function countLabel (total: number, filtered: number | undefined) {
    return filtered == null ? String(total) : `${filtered} of ${total}`
  }
  $: tabs = [
    { label: `Review Pending (${countLabel(tabCounts.pending, filteredTabCounts?.pending)})`, value: { status: _reviewPendingStatuses }, title: 'Review pending', subtitle: 'These are applications waiting to be started by the review team.' },
    { label: `In Review (${countLabel(tabCounts.inReview, filteredTabCounts?.inReview)})`, value: { status: _inReviewStatuses }, title: 'In review', subtitle: 'These are applications currently being reviewed.' },
    { label: `Review Complete (${countLabel(tabCounts.complete, filteredTabCounts?.complete)})`, value: { status: _reviewCompleteStatuses }, title: 'Review complete', subtitle: 'These applications have finished review, including results already released to the applicant.' }
  ]
  // not a status, these requests keep their real one, shown in the status column as on every other tab
  $: returnedTab = { label: `Returned to Applicant (${countLabel(tabCounts.returned, filteredTabCounts?.returned)})`, value: { returnedToApplicant: true }, title: 'Returned to applicant', subtitle: 'These applications were sent back to the applicant and have not been resubmitted. They can be reclaimed into review from the application\'s reviewer actions.' }
  $: showingReturned = filters.returnedToApplicant === true
  // the active tab is whichever one's statuses the current filter carries; default to the first
  $: activeTab = showingReturned ? returnedTab : tabs.find(t => t.value.status.some(s => filters.status?.includes(s))) ?? tabs[0]

  function formatDuration (seconds: number) {
    const d = Duration.fromObject({ seconds: Math.round(seconds) }).shiftTo('days', 'hours', 'minutes').toObject()
    const parts = (['days', 'hours', 'minutes'] as const).filter(unit => (d[unit] ?? 0) >= 1).map(unit => pluralize(unit.slice(0, -1), Math.floor(d[unit]!), true))
    return parts.length ? parts.join(', ') : 'under a minute'
  }

  // hacky workaround for defaultValue in component library checkbox not 'seeing' it's selected on form load
  // Initializer for the "Only show selected programs" checkbox: no value means checked. It resolves on the next task
  // rather than at once because, when the Filter pop-out first opens, FilterUI's preload of the form is still in
  // flight and would overwrite a value set any sooner with the URL's data, which does not have one.
  async function defaultChecked (value: boolean | undefined) {
    await new Promise(resolve => setTimeout(resolve))
    return value ?? true
  }

  // export only those requests selected, otherwise export whatever the current filters show.
  async function downloadCSV (ids?: string[]) {
    const ticket = await api.getDownloadTicket()
    const query = '?' + toQuery({ f: ids?.length ? { ids } : filters } as unknown as Parameters<typeof toQuery>[0])
    location.href = `${api.baseUrl}/csv/${ticket}/requests/reviewerdashboard${DateTime.now().toFormat('yyyyLLddHHmmss')}.csv${query}`
  }

</script>

<div class='intro-wide [ px-8 ]'>
  <!-- from lg up the tabs stay beside the tiles and scroll within the room left (TabRadio's ScrollOverflow); below it the row wraps and the tabs drop under the tiles -->
  <div class="review-header [ flex justify-between items-start flex-wrap-reverse gap-4 mb-4 lg:flex-nowrap lg:items-end ]">
    <div class="review-tabs [ w-full lg:w-auto lg:flex-1 lg:min-w-0 ]">
      <FilterUI tabs={[...tabs, returnedTab].map(t => ({ label: t.label, value: t.value }))} tabsAriaLabel="Review stage" />
    </div>
    <div class="[ flex gap-2 flex-wrap lg:flex-nowrap lg:shrink-0 ]">
      <Tile class="stat-tile [ flex flex-col gap-4 ]">
        <span class='[ text-lg ]'>First time application</span>
        <span>{pluralize('application', applicantCounts.firstTime, true)}</span>
      </Tile>
      <Tile class="stat-tile [ flex flex-col gap-4 ]">
        <span class='[ text-lg ]'>Returning application</span>
        <span>{pluralize('application', applicantCounts.returning, true)}</span>
      </Tile>
      {#if viewMetrics}
        <Tile class="stat-tile [ flex flex-col gap-4 ]">
          <span class='[ text-lg ]'>Avg. time to finish review</span>
          <span>{avgDecisionSeconds != null ? formatDuration(avgDecisionSeconds) : '--:--'}</span>
        </Tile>
      {/if}
    </div>
  </div>

  <IntroPanel title={activeTab.title} subtitle={activeTab.subtitle} />

  <ColumnList
    autoHideColumns
    searchable
    showExpandAll
    filterTitle="Request Filters"
    listActions={[
      { label: 'Export', icon: DocExport, onClick: () => downloadCSV() }
    ]}
    selectedActions={rows => [
      { label: 'Download selected', icon: DocExport, onClick: () => downloadCSV(rows.map(r => r.id)) }
    ]}
    columns={[
      { id: 'request', label: 'Request #', fixed: '90px', minWidth: 90, tags: row => [{ label: String(row.id) }] },
      { id: 'period', label: uiRegistry.getWord('period'), render: r => r.period.name },
      { id: 'login', label: uiRegistry.getWord('login'), minWidth: 100, tags: r => [{ label: r.applicant.login, type: 'green' }] },
      { id: 'name', label: 'Name', get: 'applicant.fullname' },
      showingReturned
        ? { id: 'dateReturned', label: 'Date Returned', minWidth: 120, render: r => r.returnedToApplicantAt ? twoLineDateHtml(r.returnedToApplicantAt) : '' }
        : { id: 'dateSubmitted', label: 'Date Submitted', minWidth: 120, render: r => twoLineDateHtml(r.createdAt) },
      { id: 'program', label: 'Program', minWidth: 220, component: ProgramStatusCell },
      { id: 'status', label: 'Application status', minWidth: 150, tags: r => getReviewerStatusTags(r.status, r.phase, r.closedAt) },
      { id: 'lastUpdated', label: 'Last Updated', minWidth: 120, render: r => twoLineDateHtml(r.updatedAt) },
      ...appRequestIndexes.map(index => ({
        id: 'cat_' + index.category,
        label: index.categoryLabel,
        render: r => {
          const matchingIndex = r.indexes?.find(i => i.category === index.category)
          return (matchingIndex?.values.map(v => ({ label: v.label })) ?? []).join(', ')
        }
      }))
    ]}
    rows={appRequests}
    title={uiRegistry.getPlural('appRequest')}
    actions={r => [
      {
        label: 'View',
        icon: View,
        // Heisenbug :) Resolved after console dumps slowed it down and worked.
        // defer navigation one tick past the click's synchronous handling. goto() inside the handler
        // raced with the action button's click and got dropped on the first uncached click after a fresh page load, required second click to navigate.
        onClick: async () => {
          await tick()
          await goto(resolve(`/requests/${r.id}/approve`))
        }
      }
    ]}
  >
    <svelte:fragment slot="filters">
      <FieldNestedMultiselect path="applicationStatuses" labelText="Program status" items={getProgramStatusFilterItems()} />
      <FieldMultiselect path="programKeys" labelText="Program" label="Choose one or more" items={programs.map(p => ({ value: p.key, label: p.title }))} />
      <FieldMultiselect path="periodIds" labelText={uiRegistry.getPlural('period')} label="Choose one or more" items={periods.map(p => ({ value: p.id, label: p.name }))} filterable />
      <FieldDate path="submittedAfter" labelText="Submitted After" placeholder="Select a date" beginningOfDay />
      <FieldDate path="submittedBefore" labelText="Submitted Before" placeholder="Select a date" endOfDay />
      <!-- the dashboard lists open requests; closed ones appear only when asked for here -->
      <FieldCheckbox path="closed" labelText="Closed or Cancelled only" />
      <!-- with a Program or Program status filter chosen, each row lists only the programs that matched it; unchecked, all of the request's programs -->
      <!-- hacky fix for component lib checkbox (trying to not use custom checkbox). 
             A preloaded form skips defaultValue but still runs `initialize`, so the empty Field on the
             same path turns "no value" into true. An explicit false (unchecked) is left alone. -->
      <Field path="onlySelectedPrograms" initialize={defaultChecked} />
      <FieldCheckbox path="onlySelectedPrograms" labelText="Only show selected programs" defaultValue={true} />
    </svelte:fragment>
    <svelte:fragment let:row>
      <div class="[ mb-2 ]"><strong>Programs</strong></div>
      <ProgramStatusCell {row} rollup={false} />
    </svelte:fragment>
  </ColumnList>

  <Pagination
    {totalItems}
    pageSize={25}
    chooseSize
  />
</div>

<style>
  .intro-wide :global(.intro-panel .content-start) {
    max-width: none;
  }
  /* the header row owns the spacing below the tabs; FilterUI's own bottom margin would double it */
  .review-tabs :global(.filter-ui-container) {
    margin-bottom: 0;
  }
  /* FilterUI's tab wrapper is a flex item that will not shrink below its tabs; let it, so the tab scroller inside has something to overflow */
  .review-tabs :global(.tab-radio) {
    width: 100%;
    min-width: 0;
  }
</style>
