import { DateTime } from 'luxon'
import { Cache, keyby, stringify } from 'txstate-utils'
import {
  getConfigurationData, getPeriodProgramRequirements, getPeriodPrograms, getPeriods,
  type Period, type PromptDefinitionProcessed, type RequirementDefinitionProcessed
} from '../internal.js'

/**
 * The period part of the applicant guide: what an administrator changed for each period an
 * applicant can be in - program names, what is switched off, and settings that differ from the
 * defaults in the code.
 *
 * The guide is served without login, so this publishes only what the scope names: programs with
 * applicant requirements, those requirements, and prompts an applicant answers. Reviewer-side
 * configuration is never read. Only reviewed periods are described, so one an administrator is
 * still setting up stays private.
 */

/** The applicant-side definitions the guide describes; nothing outside it may be published. */
export interface ApplicantGuideScope {
  programs: { key: string, title: string, navTitle: string, shortTitle: string, requirementKeys: string[] }[]
  requirements: Map<string, RequirementDefinitionProcessed>
  prompts: Map<string, PromptDefinitionProcessed>
}

interface GuidePeriod {
  period: Period
  /** absent when the period has no row for the program, which evaluation treats as enabled */
  programs: Record<string, { title: string, navTitle: string, shortTitle: string, enabled: boolean } | undefined>
  /** `${programKey}.${requirementKey}` for every pair switched off */
  disabledRequirements: Set<string>
  /** stored settings by definition key; a key with no row is absent */
  config: Record<string, any>
}

export function codeBlock (lang: string, body: string) {
  // a longer fence keeps a body that itself contains ``` from closing the block early
  const fence = body.includes('```') ? '````' : '```'
  return [fence + lang, body, fence]
}

export function alsoShownAs (names: { title: string, navTitle: string, shortTitle: string }) {
  return [...new Set([names.navTitle, names.shortTitle])].filter(name => name && name !== names.title).map(name => `"${name}"`).join(', ')
}

function hasContent (value: unknown) {
  return value != null && (typeof value !== 'object' || Object.keys(value).length > 0)
}

function configurableKeys (scope: ApplicantGuideScope) {
  return [
    ...[...scope.requirements.values()].filter(req => req.configuration != null).map(req => req.key),
    ...[...scope.prompts].filter(([, prompt]) => prompt.configuration != null).map(([key]) => key)
  ]
}

async function loadGuidePeriods (scope: ApplicantGuideScope): Promise<GuidePeriod[]> {
  // accepting applications now, or going to: reviewed, and not yet closed
  const [open, upcoming] = await Promise.all([getPeriods({ openNow: true }), getPeriods({ opensAfter: DateTime.now() })])
  const periods = Object.values(keyby([...open, ...upcoming].filter(period => period.reviewed), 'id'))
    .sort((a, b) => a.openDate.toMillis() - b.openDate.toMillis())
  if (!periods.length || !scope.programs.length) return periods.map(period => ({ period, programs: {}, disabledRequirements: new Set(), config: {} }))

  const periodIds = periods.map(period => period.id)
  const configKeys = configurableKeys(scope)
  // every query is narrowed to the scope's keys, so reviewer-side rows are never fetched
  const [periodPrograms, periodRequirements, configRows] = await Promise.all([
    getPeriodPrograms({ periodIds, keys: scope.programs.map(program => program.key) }),
    getPeriodProgramRequirements({ periodIds, programKeys: scope.programs.map(program => program.key), requirementKeys: [...scope.requirements.keys()] }),
    configKeys.length ? getConfigurationData(periodIds.flatMap(periodId => configKeys.map(definitionKey => ({ periodId, definitionKey })))) : []
  ])

  return periods.map(period => {
    const programs: GuidePeriod['programs'] = {}
    for (const pp of periodPrograms) if (pp.periodId === period.id) programs[pp.key] = { title: pp.title, navTitle: pp.navTitle, shortTitle: pp.shortTitle, enabled: pp.enabled }
    const disabledRequirements = new Set(periodRequirements.filter(ppr => ppr.periodId === period.id && !ppr.enabled).map(ppr => `${ppr.programKey}.${ppr.key}`))
    const config: Record<string, any> = {}
    for (const row of configRows) if (row.periodId === period.id) config[row.definitionKey] = row.data
    return { period, programs, disabledRequirements, config }
  })
}

function formatDate (date: DateTime) {
  return date.toISO({ suppressMilliseconds: true }) ?? date.toString()
}

function renderPeriod ({ period, programs, disabledRequirements, config }: GuidePeriod, scope: ApplicantGuideScope) {
  const out: string[] = [`### ${period.name}`, '']
  out.push(`- Opens: ${formatDate(period.openDate)}`)
  out.push(`- Closes: ${period.closeDate ? formatDate(period.closeDate) : 'no closing date set'}`)
  out.push('')

  if (scope.programs.length) {
    out.push('Programs in this period:', '')
    for (const program of scope.programs) {
      const periodProgram = programs[program.key]
      const names = periodProgram ?? program
      const title = names.title
      const otherNames = alsoShownAs(names)
      const renamed = (otherNames ? `, also shown as ${otherNames}` : '') + (title !== program.title ? ` - the rest of this guide calls it "${program.title}"` : '')
      if (periodProgram?.enabled === false) {
        out.push(`- **${title}** (\`${program.key}\`)${renamed}: not offered in this period.`)
        continue
      }
      out.push(`- **${title}** (\`${program.key}\`)${renamed}`)
      const switchedOff = program.requirementKeys.filter(key => disabledRequirements.has(`${program.key}.${key}`))
      if (switchedOff.length) {
        out.push(`  - Switched off, so not checked and its prompts are not asked for this program: ${switchedOff.map(key => `${scope.requirements.get(key)?.title ?? key} (\`${key}\`)`).join(', ')}`)
      }
    }
    out.push('')
  }

  const titles: string[] = []
  for (const req of scope.requirements.values()) {
    if (!req.smartTitle || config[req.key] == null) continue
    let title: string | undefined
    // a title is decoration; a definition that throws on it must not take the guide down
    try {
      title = req.smartTitle(config[req.key])
    } catch {
      continue
    }
    if (title && title !== req.title) titles.push(`- "${req.title}" (\`${req.key}\`) is shown to the applicant as "${title}"`)
  }
  if (titles.length) out.push('Requirement titles in this period:', '', ...titles, '')

  const settings: string[] = []
  const definitions: [string, string, string, any][] = [
    ...[...scope.requirements.values()].map(req => ['Requirement', req.key, req.title, req.configuration] as [string, string, string, any]),
    ...[...scope.prompts].map(([key, prompt]) => ['Prompt', key, prompt.title, prompt.configuration] as [string, string, string, any])
  ]
  for (const [kind, key, title, configuration] of definitions) {
    if (configuration == null) continue
    const stored = config[key]
    if (stored == null) {
      // evaluation hands the rule empty settings in this case, not the defaults
      if (hasContent(configuration.default)) settings.push(`${kind} "${title}" (\`${key}\`): no settings are stored for this period, so the defaults below do not apply and the rule sees empty settings.`, '')
    } else if (stringify(stored) !== stringify(configuration.default ?? {})) {
      settings.push(`${kind} "${title}" (\`${key}\`):`, '', ...codeBlock('json', JSON.stringify(stored, null, 2)), '')
    }
  }
  if (settings.length) {
    out.push('Settings in this period that differ from the default settings shown further down. Use these in place of the defaults:', '', ...settings)
    out.push('Every other setting in this period matches its default.', '')
  } else {
    out.push('Every setting in this period matches the default settings shown further down.', '')
  }
  return out
}

export function renderPeriodSections (periods: GuidePeriod[], scope: ApplicantGuideScope) {
  const out: string[] = ['## Application periods', '']
  if (!periods.length) {
    out.push('No application period is open or scheduled right now, so there is nothing period-specific to add. The rest of this guide describes the defaults.', '')
    return out.join('\n')
  }
  out.push(
    'An applicant applies within an application period, and administrators can adjust things for each one: what a program is called, which programs and requirements are in use, and the settings the rules read. The rest of this guide describes the defaults; this section lists what is different in each period.',
    '',
    '- Find the applicant\'s period by its name, which the application shows them. If you cannot tell which period they are in, ask.',
    '- Where a period below says something different from the rest of this guide, the period is right.',
    '- Compare the dates with today\'s date. A period whose opening date is still in the future is not accepting applications yet and its details can still change. A period whose closing date has passed no longer accepts new requests.',
    '- This section is refreshed a few times a day, so a change made in the last several hours may not be here yet. A period that is not listed is closed or not yet published.',
    ''
  )
  for (const period of periods) out.push(...renderPeriod(period, scope))
  return out.join('\n')
}

/** Hours a rendered period section is reused. Periods are reconfigured over weeks or months, not minutes. */
const REFRESH_HOURS = 8

let scope: ApplicantGuideScope | undefined

const periodSectionsCache = new Cache(async () => {
  return renderPeriodSections(await loadGuidePeriods(scope!), scope!)
}, { freshseconds: REFRESH_HOURS * 3600, staleseconds: REFRESH_HOURS * 3600 })

export function setApplicantGuideScope (newScope: ApplicantGuideScope) {
  scope = newScope
}

/** The period sections, read from the database at most once every 8 hours. Rejects if that read fails; a failure is not cached. */
export async function getPeriodSections () {
  return await periodSectionsCache.get()
}
