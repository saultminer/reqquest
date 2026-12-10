import { expect, test } from './fixtures.js'
import { applicationAction, expectAction, expectRefused, requestAction, seededPeriodId, submitQualifiedRequest, updatePromptMutation, type Graphql } from './complex.flow.js'
import { correctionsState, previewImpact, savePrompt } from './corrections.flow.js'
import { promptMapApplicantQualified } from './complex.promptdata.js'

/**
 * An invalidated answer holds every application that rests on it. The complex demo's three programs all share
 * `state_residence_prompt` (PREQUAL) and the reviewer's `review_applicant_state_residence_info_prompt` (APPROVAL), which
 * sends the residence answer back for correction when the reviewer finds it unacceptable. An invalidation is stored per
 * prompt key across the request, but only the first application owns the AVAILABLE row; the other two see the prompt as
 * a duplicate and used to carry on as though nothing was outstanding.
 *
 * The reviewer is told what their answer caused through `correctionsCaused` on the prompt they answered.
 */
const programs = ['adopt_a_dog_program', 'adopt_a_cat_program', 'foster_a_pet_program']
const residence = 'state_residence_prompt'
const residenceReview = 'review_applicant_state_residence_info_prompt'
const correction = 'The zip code does not match the identification provided'

type CorrectionCaused = { promptKey: string, title: string, reason: string | null, holdsApplication: boolean, otherProgramsHeld: string[] }
type PromptState = { id: number, key: string, invalidated: boolean, invalidatedReason: string | null, invalidatedByPromptKey: string | null, awaitingCorrection: boolean, correctionsCaused: CorrectionCaused[] }
type ApplicationState = { id: string, programKey: string, title: string, phase: string, awaitingCorrection: boolean, requirements: { prompts: PromptState[] }[] }

async function applications (graphql: Graphql, appRequestId: number) {
  const response = await graphql<{ appRequests?: { applications: ApplicationState[] }[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) { appRequests(filter: { ids: $ids }) { applications {
      id programKey title phase awaitingCorrection
      requirements { prompts { id key invalidated invalidatedReason invalidatedByPromptKey awaitingCorrection correctionsCaused { promptKey title reason holdsApplication otherProgramsHeld } } }
    } } }
  `, { ids: [appRequestId] })
  if (!response.appRequests) throw new Error(`applications query failed: ${JSON.stringify(response.errors)}`)
  return response.appRequests[0].applications
}
const promptsOf = (app: ApplicationState, key: string) => app.requirements.flatMap(r => r.prompts.filter(p => p.key === key))

test.describe.serial('A correction on a shared answer holds every program that uses it', { tag: '@complex' }, () => {
  // the seeded period allows one request per applicant and the other complex specs use applicant through applicant5 in it
  test.use({ login: 'applicant6' })
  let appRequestId = 0

  test('Applicant - qualify for all three programs and submit', async ({ adminRequest, request }) => {
    appRequestId = await submitQualifiedRequest(request.graphql, 'applicant6', await seededPeriodId(adminRequest.graphql))
    const apps = await applications(request.graphql, appRequestId)
    expect(apps.map(a => a.programKey).sort()).toEqual([...programs].sort())
  })

  test('Reviewer - finding the residence answer unacceptable holds all three programs', async ({ suRequest }) => {
    const before = await applications(suRequest.graphql, appRequestId)
    const [review] = before.flatMap(a => promptsOf(a, residenceReview))
    await expectAction(suRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: review.id, data: { residencyInfoAcceptable: false, corrections: correction } })

    const apps = await applications(suRequest.graphql, appRequestId)
    for (const app of apps) {
      expect(app.awaitingCorrection, app.programKey).toEqual(true)
      expect(app.phase, app.programKey).not.toEqual('READY_FOR_WORKFLOW')
      const rows = promptsOf(app, residence)
      expect(rows.length, app.programKey).toBeGreaterThan(0)
      for (const row of rows) {
        expect(row.invalidated, app.programKey).toEqual(true)
        expect(row.invalidatedReason, app.programKey).toEqual(correction)
        expect(row.invalidatedByPromptKey, app.programKey).toEqual(residenceReview)
        expect(row.awaitingCorrection, app.programKey).toEqual(true)
      }
      await expectRefused(suRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: app.id })
    }
  })

  test('Reviewer - the answer that caused it reports the correction and every program it holds', async ({ suRequest }) => {
    const apps = await applications(suRequest.graphql, appRequestId)
    for (const app of apps) {
      const others = apps.filter(a => a.id !== app.id).map(a => a.title).sort()
      for (const review of promptsOf(app, residenceReview)) {
        expect(review.correctionsCaused, app.programKey).toHaveLength(1)
        const [caused] = review.correctionsCaused
        expect(caused, app.programKey).toMatchObject({ promptKey: residence, reason: correction, holdsApplication: true })
        expect([...caused.otherProgramsHeld].sort(), app.programKey).toEqual(others)
      }
    }
  })

  test('Applicant - is not told what the reviewer\'s answer caused', async ({ request }) => {
    for (const app of await applications(request.graphql, appRequestId)) {
      for (const prompt of app.requirements.flatMap(r => r.prompts)) {
        expect(prompt.correctionsCaused, prompt.key).toEqual([])
        expect(prompt.invalidatedByPromptKey, prompt.key).toBeNull()
        expect(prompt.awaitingCorrection, prompt.key).toEqual(false)
      }
    }
  })

  test('Reviewer - accepting the residence answer releases all three programs at once', async ({ suRequest }) => {
    const before = await applications(suRequest.graphql, appRequestId)
    const [review] = before.flatMap(a => promptsOf(a, residenceReview))
    await expectAction(suRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: review.id, data: { residencyInfoAcceptable: true } })

    for (const app of await applications(suRequest.graphql, appRequestId)) {
      expect(app.awaitingCorrection, app.programKey).toEqual(false)
      for (const row of promptsOf(app, residence)) {
        expect(row.invalidated, app.programKey).toEqual(false)
        expect(row.invalidatedByPromptKey, app.programKey).toBeNull()
        expect(row.awaitingCorrection, app.programKey).toEqual(false)
      }
      for (const row of promptsOf(app, residenceReview)) expect(row.correctionsCaused, app.programKey).toEqual([])
    }
  })

  test('Reviewer - releasing a shared correction lists every program it holds, once', async ({ suRequest }) => {
    const before = await applications(suRequest.graphql, appRequestId)
    const [review] = before.flatMap(a => promptsOf(a, residenceReview))
    await expectAction(suRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: review.id, data: { residencyInfoAcceptable: false, corrections: correction } })
    await expectAction(suRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })

    const state = await correctionsState(suRequest.graphql, appRequestId)
    expect(state.phase).toEqual('SUBMITTED')
    expect(state.correctionsOutstanding).toHaveLength(1)
    expect(state.correctionsOutstanding[0]).toMatchObject({ promptKey: residence, state: 'NOT_CORRECTED', reason: correction })
    expect([...state.correctionsOutstanding[0].programsHeld].sort()).toEqual(before.map(a => a.title).sort())
  })

  test('Applicant - is warned when a correction to the shared answer would disqualify every program', async ({ request }) => {
    const residenceAnswer = promptMapApplicantQualified.get(residence)!.get('pass_0')
    const impact = await previewImpact(request.graphql, appRequestId, residence, { ...residenceAnswer, state: 'Ohio' })
    expect(impact?.disqualifiedPrograms.map(p => p.programKey).sort()).toEqual([...programs].sort())
    // nothing was saved by asking
    expect((await correctionsState(request.graphql, appRequestId)).correctionsRequestedAt).not.toBeNull()
  })

  test('Applicant - one correction releases all three programs and sends the check back for review', async ({ request, suRequest }) => {
    const residenceAnswer = promptMapApplicantQualified.get(residence)!.get('pass_0')
    await savePrompt(request.graphql, appRequestId, residence, { ...residenceAnswer, zipCode: '76901' })

    const applicant = await correctionsState(request.graphql, appRequestId)
    expect(applicant.phase).toEqual('SUBMITTED')
    expect(applicant.correctionsRequestedAt).toBeNull()
    expect(applicant.prompts.some(p => p.actions.update)).toEqual(false)

    for (const app of await applications(suRequest.graphql, appRequestId)) {
      for (const row of promptsOf(app, residence)) {
        expect(row.invalidated, app.programKey).toEqual(false)
        expect(row.awaitingCorrection, app.programKey).toEqual(false)
      }
      // each program is now waiting on the reviewer, not the applicant
      for (const row of promptsOf(app, residenceReview)) expect(row.invalidated, app.programKey).toEqual(true)
    }
  })
})
