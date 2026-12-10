import { type RequirementDefinition, RequirementStatus, RequirementType } from '@reqquest/api'
import { type MutationMessage, MutationMessageType } from '@txstate-mws/graphql-server'
import { AcceptCatPromptData, ConfirmCatMicrochipServicePromptData, CurrentCatOwnerPromptData, CurrentCatOwnerRequirementConfigSchema, OwnerCatAllergyPromptData, OwnerCatMicrochipServiceData, PreviousCatOwnerPromptData, ReviewApplicantCatInfoPromptData } from '../models/index.js'

export const previous_catowner_qual_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'previous_catowner_qual_req',
  title: 'Provide previous cat owner info',
  navTitle: 'Previous cat owner info',
  description: 'Provide previous cat owner information',
  promptKeys: ['previous_catowner_prompt'],
  resolve: (data, config) => {
    const catOwnerPromptData = data.previous_catowner_prompt as PreviousCatOwnerPromptData
    if (catOwnerPromptData?.owned != null) {
      if (catOwnerPromptData.owned === false) {
        // disqualifying on purpose: it rules out cat and foster before submission while dog stays eligible, which is what
        // lets a reviewer's correction of this answer bring the moot cat answers behind it back (see correctionreturn spec)
        return { status: RequirementStatus.DISQUALIFYING, reason: 'Previous cat ownership is required.' }
      } else {
        return { status: RequirementStatus.MET }
      }
    }
    return { status: RequirementStatus.PENDING }
  }
}

export const current_catowner_qual_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'current_catowner_qual_req',
  title: 'Provide current cat owner info',
  navTitle: 'Current cat owner info',
  description: 'Provide current cat owner information',
  promptKeys: ['current_catowner_prompt'],
  resolve: (data, config) => {
    const catOwnerPromptData = data.current_catowner_prompt as CurrentCatOwnerPromptData
    if (catOwnerPromptData == null) return { status: RequirementStatus.PENDING }
    if (!catOwnerPromptData.owned) {
      return { status: RequirementStatus.MET }
    } else {
      if (catOwnerPromptData.count == null) return { status: RequirementStatus.PENDING }
      if (catOwnerPromptData.count >= config.maxCount) return { status: RequirementStatus.WARNING, reason: 'Too many cats currently, waivers available case-by-case' }
      return { status: RequirementStatus.MET }
    }
  },
  configuration: {
    schema: CurrentCatOwnerRequirementConfigSchema,
    validate: config => {
      const messages: MutationMessage[] = []
      if (config.maxCount == null) {
        messages.push({ type: MutationMessageType.error, message: 'Please specify the maximum number of cats permitted in the home.', arg: 'maxCount' })
      }
      return messages
    },
    default: { maxCount: 3 }
  }
}

export const owner_cat_allergy_qual_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'owner_cat_allergy_qual_req',
  title: 'Provide cat allergy info ',
  navTitle: 'Owner cat allergies',
  description: 'Provide owner cat allergy information',
  promptKeys: ['owner_cat_allergy_prompt'],
  resolve: (data, config) => {
    const catOwnerPromptData = data.owner_cat_allergy_prompt as OwnerCatAllergyPromptData
    if (catOwnerPromptData == null) return { status: RequirementStatus.PENDING }
    if (catOwnerPromptData.allergic) {
      return { status: RequirementStatus.WARNING, reason: 'We reserve the right to deny applications with known allergies (based on years of consistently high return rates).' }
    } else {
      return { status: RequirementStatus.MET }
    }
  }
}

export const owner_cat_microchip_service_qual_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'owner_cat_microchip_service_qual_req',
  title: 'Microchip service',
  navTitle: 'Microchip service',
  description: 'Applicant will pay for microchip service',
  promptKeys: ['owner_cat_microchip_service_prompt'],
  resolve: (data, config) => {
    const catOwnerPromptData = data.owner_cat_microchip_service_prompt as OwnerCatMicrochipServiceData
    if (catOwnerPromptData == null) return { status: RequirementStatus.PENDING }
    if (!catOwnerPromptData.agreeToPay) {
      return { status: RequirementStatus.WARNING, reason: 'We reserve the right to deny applications who do not agree to cover microchipping costs.' }
    } else {
      return { status: RequirementStatus.MET }
    }
  }
}

export const review_applicant_cat_info_app_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'review_applicant_cat_info_app_req',
  title: 'Review applicant cat info',
  navTitle: 'Review applicant cat info',
  description: 'A Reviewer will evaluate appicant cat info for discrepancies.',
  promptKeys: ['review_applicant_cat_info_prompt'],
  resolve: (data, config) => {
    const revCatInfoData = data.review_applicant_cat_info_prompt as ReviewApplicantCatInfoPromptData
    if (revCatInfoData == null) return { status: RequirementStatus.PENDING, blame: ['review_applicant_cat_info_prompt'] }
    if (revCatInfoData.previousCatAcceptable === false) return { status: RequirementStatus.DISQUALIFYING, blame: ['previous_catowner_prompt'] }
    if (revCatInfoData.currentCatAcceptable === false) return { status: RequirementStatus.DISQUALIFYING, blame: ['current_catowner_prompt'] }
    if (revCatInfoData.livingSpaceAcceptable === false) return { status: RequirementStatus.DISQUALIFYING, blame: ['living_space_prompt'] }
    if (revCatInfoData.allergyAcceptable === false) return { status: RequirementStatus.DISQUALIFYING, blame: ['owner_cat_allergy_prompt'] }
    if (revCatInfoData.microchipAgree === false) return { status: RequirementStatus.DISQUALIFYING, blame: ['owner_cat_microchip_service_prompt'] }
    return { status: RequirementStatus.MET }
  }
}

export const accept_adopt_cat_req: RequirementDefinition = {
  type: RequirementType.ACCEPTANCE,
  key: 'accept_adopt_cat_req',
  title: 'Select an available cat',
  navTitle: 'Select available cat',
  description: 'An applicant can select one of the available cats for adoption.',
  promptKeys: ['accept_cat_prompt'],
  resolve: (data, config) => {
    const acceptCatPrompt = data.accept_cat_prompt as AcceptCatPromptData
    if (acceptCatPrompt == null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}

export const confirm_cat_microchip_service_workflow_req: RequirementDefinition = {
  type: RequirementType.WORKFLOW,
  key: 'confirm_cat_microchip_service_workflow_req',
  title: 'Confirm applicant microchip service',
  navTitle: 'Review Confirm applicant microchip service cat info',
  description: 'Register date and time the applicant completed the microchip service.',
  promptKeys: ['confirm_cat_microchip_service_prompt'],
  resolve: (data, config) => {
    const confMicroSvcData = data.confirm_cat_microchip_service_prompt as ConfirmCatMicrochipServicePromptData
    if (confMicroSvcData == null) return { status: RequirementStatus.PENDING }
    if (confMicroSvcData.serviceDate === null) return { status: RequirementStatus.PENDING }
    return { status: RequirementStatus.MET }
  }
}
