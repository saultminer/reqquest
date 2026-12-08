import { Context, ValidatedResponse } from '@txstate-mws/graphql-server'
import { sortby } from 'txstate-utils'
import { Arg, Ctx, FieldResolver, ID, Mutation, Query, Resolver, Root } from 'type-graphql'
import {
  Access, AccessUser, AccessUserFilter, AccessRole, AccessRoleFilter, AccessRoleValidatedResponse,
  RoleActions, AccessUserService, AccessRoleService, AccessRoleGrantCreate, AccessRoleGrant,
  AccessUserIdentifier, AccessRoleInput, AccessControl, AccessControlGroup, controlGroups,
  AccessRoleGrantUpdate, appConfig, AccessTagCategory, AccessTag, AccessGrantTag,
  AccessRoleGrantActions, AccessRoleServiceInternal, AppRequestService, ControlGroupDefinitionProcessed,
  TagCategoryDefinition, PeriodService, RQContext, hasApplicantGuide,
  AccessRoleGroup,
  AccessRoleGroupManager,
  Pagination,
  PaginationInfoWithTotalItems,
  AnnouncementService
} from '../internal.js'
import { DateTime } from 'luxon'

@Resolver(of => Access)
export class AccessResolver {
  @Query(returns => Access, { description: `
    This is the global access object. Each field represents a global permission
    like the ability to view the role management interface.
  ` })
  async access (@Ctx() ctx: Context) {
    return {}
  }

  @FieldResolver(returns => AccessUser, { nullable: true, description: 'The current user, if any.' })
  async user (@Ctx() ctx: RQContext) {
    return ctx.authInfo.user
  }

  @FieldResolver(returns => Boolean, { description: 'Current user may create a new app request for themselves and should be shown the Create App Request button.' })
  async createAppRequestSelf (@Ctx() ctx: Context) {
    return await ctx.svc(AppRequestService).canCreateOwn()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user may create a new app request on behalf of another user and should be shown the Create App Request button on the reviewer dashboard or main app request list.' })
  async createAppRequestOther (@Ctx() ctx: Context) {
    return await ctx.svc(AppRequestService).canCreateOther()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the metrics UI.' })
  async viewMetrics (@Ctx() ctx: Context) {
    return ctx.svc(AccessRoleService).mayViewMetrics()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the role management UI.' })
  async viewRoleManagement (@Ctx() ctx: Context) {
    return ctx.svc(AccessRoleService).mayViewRoleManagement()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to create new roles in the role management UI.' })
  async createRole (@Ctx() ctx: Context) {
    return ctx.svc(AccessRoleService).mayCreate()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the period management UI.' })
  async viewPeriodManagement (@Ctx() ctx: Context) {
    return ctx.svc(AccessRoleService).mayViewPeriodManagement()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to create new periods in the period management UI.' })
  async createPeriod (@Ctx() ctx: Context) {
    return ctx.svc(PeriodService).mayCreate()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the reviewer dashboard.' })
  async viewReviewerInterface (@Ctx() ctx: Context) {
    return ctx.svc(AppRequestService).mayViewReviewerInterface()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the applicant dashboard.' })
  async viewApplicantDashboard (@Ctx() ctx: Context) {
    return ctx.svc(AppRequestService).mayViewApplicantDashboard()
  }

  @FieldResolver(returns => Boolean, { description: 'The applicant guide for AI agents is being served at /help/applicant-guide.md. Not a permission: the guide is public. The UI offers applicants a way to hand it to their AI assistant when this is true.' })
  applicantGuide () {
    return hasApplicantGuide()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the app request list.' })
  async viewAppRequestList (@Ctx() ctx: Context) {
    return ctx.svc(AppRequestService).mayViewReviewerInterface()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to view the announcement management page, whether or not they may change anything.' })
  async viewAnnouncementManagement (@Ctx() ctx: Context) {
    return ctx.svc(AnnouncementService).mayViewAnnouncementManagement()
  }

  @FieldResolver(returns => Boolean, { description: 'Current user is permitted to manage site-wide announcements: create, update, and delete them.' })
  async manageAnnouncements (@Ctx() ctx: Context) {
    return ctx.svc(AnnouncementService).mayManage()
  }
}

@Resolver(of => AccessRoleGroup)
export class AccessRoleGroupResolver {
  @FieldResolver(returns => [AccessRoleGroupManager])
  async managers (@Ctx() ctx: Context, @Root() accessRoleGroup: AccessRoleGroup) {
    const remoteGroup = await ctx.svc(AccessRoleService).getRemoteGroupByGroupName(accessRoleGroup.groupName)
    return remoteGroup?.managers ?? []
  }

  @FieldResolver(returns => DateTime, { nullable: true })
  async dateCreated (@Ctx() ctx: Context, @Root() accessRoleGroup: AccessRoleGroup) {
    const remoteGroup = await ctx.svc(AccessRoleService).getRemoteGroupByGroupName(accessRoleGroup.groupName)
    return remoteGroup?.dateCreated
  }
}

@Resolver(of => AccessRole)
export class AccessRoleResolver {
  @Query(returns => [AccessRole])
  async roles (@Ctx() ctx: Context, @Arg('filter', { nullable: true }) filter?: AccessRoleFilter) {
    return await ctx.svc(AccessRoleService).findAccessRole(filter)
  }

  @Query(returns => [String], { description: 'A list of all possible scopes. Scopes are used to limit users when they are accessing the system through an alternate UI or login method. For instance, if you generate an authentication token to give to a third party, it may have a scope identifying that third party and limiting their access even though they are acting as you. Roles must match the token scope in order to apply permissions.' })
  scopes (@Ctx() ctx: Context) {
    return appConfig.scopes ?? []
  }

  @FieldResolver(returns => [AccessRoleGroup])
  async groups (@Ctx() ctx: Context, @Root() accessRole: AccessRole) {
    return await ctx.svc(AccessRoleService).getGroupsByRoleId(accessRole.id)
  }

  @FieldResolver(returns => [AccessRoleGrant])
  async grants (@Ctx() ctx: Context, @Root() accessRole: AccessRole) {
    return await ctx.svc(AccessRoleService).getGrantsByRoleId(accessRole.id)
  }

  @FieldResolver(returns => RoleActions)
  actions (@Root() accessRole: AccessRole) {
    return accessRole
  }

  @Mutation(returns => AccessRoleValidatedResponse)
  async roleCreate (@Ctx() ctx: Context,
    @Arg('role') role: AccessRoleInput,
    @Arg('copyRoleId', type => ID, { nullable: true }) copyRoleId?: string,
    @Arg('validateOnly', { nullable: true }) validateOnly?: boolean
  ) {
    return await ctx.svc(AccessRoleService).createAccessRole(role, copyRoleId, validateOnly)
  }

  @Mutation(returns => AccessRoleValidatedResponse)
  async roleUpdate (@Ctx() ctx: Context,
    @Arg('roleId', type => ID) roleId: string,
    @Arg('role') role: AccessRoleInput,
    @Arg('validateOnly', { nullable: true }) validateOnly?: boolean
  ) {
    return await ctx.svc(AccessRoleService).updateAccessRole(roleId, role, validateOnly)
  }

  @Mutation(returns => ValidatedResponse)
  async roleDelete (@Ctx() ctx: Context, @Arg('roleId', type => ID) roleId: string) {
    return await ctx.svc(AccessRoleService).deleteAccessRole(roleId)
  }
}

@Resolver(of => AccessRoleGrant)
export class AccessRoleGrantResolver {
  @FieldResolver(returns => [String])
  async controls (@Ctx() ctx: Context, @Root() accessRoleGrant: AccessRoleGrant) {
    return await ctx.svc(AccessRoleService).getControlsByGrantId(accessRoleGrant.id)
  }

  @FieldResolver(returns => [AccessGrantTag])
  async tags (@Ctx() ctx: Context, @Root() accessRoleGrant: AccessRoleGrant) {
    return await ctx.svc(AccessRoleService).getTagsByGrantId(accessRoleGrant.internalId)
  }

  @FieldResolver(returns => AccessRoleGrantActions)
  actions (@Root() accessRoleGrant: AccessRoleGrant) {
    return accessRoleGrant
  }

  @Mutation(returns => AccessRoleValidatedResponse)
  async roleAddGrant (@Ctx() ctx: Context, @Arg('roleId', type => ID) roleId: string,
    @Arg('grant') grant: AccessRoleGrantCreate,
    @Arg('validateOnly', { nullable: true }) validateOnly?: boolean
  ) {
    return await ctx.svc(AccessRoleService).addAccessRoleGrant(roleId, grant, validateOnly)
  }

  @Mutation(returns => AccessRoleValidatedResponse)
  async roleUpdateGrant (@Ctx() ctx: Context, @Arg('grantId', type => ID) grantId: string,
    @Arg('grant') grant: AccessRoleGrantUpdate,
    @Arg('validateOnly', { nullable: true }) validateOnly?: boolean
  ) {
    return await ctx.svc(AccessRoleService).updateAccessRoleGrant(grantId, grant, validateOnly)
  }

  @Mutation(returns => AccessRoleValidatedResponse)
  async roleDeleteGrant (@Ctx() ctx: Context, @Arg('grantId', type => ID) grantId: string) {
    return await ctx.svc(AccessRoleService).deleteAccessRoleGrant(grantId)
  }
}

@Resolver(of => AccessRoleGrantActions)
export class AccessRoleGrantActionsResolver {
  @FieldResolver(returns => Boolean)
  async update (@Ctx() ctx: Context, @Root() accessRoleGrant: AccessRoleGrant) {
    const role = await ctx.svc(AccessRoleServiceInternal).findAccessRoleById(accessRoleGrant.roleId)
    return ctx.svc(AccessRoleService).mayUpdate(role!)
  }

  @FieldResolver(returns => Boolean)
  async delete (@Ctx() ctx: Context, @Root() accessRoleGrant: AccessRoleGrant) {
    const role = await ctx.svc(AccessRoleServiceInternal).findAccessRoleById(accessRoleGrant.roleId)
    return ctx.svc(AccessRoleService).mayDelete(role!)
  }
}

@Resolver(of => AccessGrantTag)
export class AccessGrantTagResolver {
  @FieldResolver(returns => String)
  async label (@Ctx() ctx: Context, @Root() tag: AccessGrantTag) {
    const controlGroup = controlGroups[tag.controlGroup] as ControlGroupDefinitionProcessed
    const category = controlGroup.tagCategoryLookup[tag.category] as TagCategoryDefinition
    return await category.getLabel?.(tag.tag) ?? tag.tag
  }

  @FieldResolver(returns => String, { nullable: true, description: 'Extra context for the tag, such as the other titles a program has gone by in different periods.' })
  async description (@Ctx() ctx: Context, @Root() tag: AccessGrantTag) {
    const controlGroup = controlGroups[tag.controlGroup] as ControlGroupDefinitionProcessed
    const category = controlGroup.tagCategoryLookup[tag.category] as TagCategoryDefinition
    return await category.getDescription?.(tag.tag)
  }
}

@Resolver(of => RoleActions)
export class RoleActionsResolver {
  @FieldResolver(returns => Boolean)
  update (@Ctx() ctx: Context, @Root() role: AccessRole) {
    return ctx.svc(AccessRoleService).mayUpdate(role)
  }

  @FieldResolver(returns => Boolean)
  delete (@Ctx() ctx: Context, @Root() role: AccessRole) {
    return ctx.svc(AccessRoleService).mayDelete(role)
  }
}

@Resolver(of => AccessUser)
export class AccessUserResolver {
  @Query(returns => [AccessUser])
  async accessUsers (@Ctx() ctx: RQContext, @Arg('filter', { nullable: true }) filter?: AccessUserFilter, @Arg('paged', { nullable: true }) paged?: Pagination) {
    return await ctx.executePaginated('accessUsers', paged, new PaginationInfoWithTotalItems(), async pageInfo => {
      return await ctx.svc(AccessUserService).find(pageInfo, filter, paged)
    })
  }

  @FieldResolver(returns => [String])
  groups (@Ctx() ctx: Context, @Root() accessUser: AccessUser) {
    return ctx.svc(AccessUserService).getGroupsByUserId(accessUser.internalId)
  }

  @FieldResolver(returns => [AccessRole])
  async roles (@Ctx() ctx: Context, @Root() accessUser: AccessUser) {
    return (await ctx.svc(AccessRoleService).findAccessRolesByUserId(accessUser.internalId)) ?? []
  }

  @FieldResolver(returns => [AccessUserIdentifier])
  async otherIdentifiers (@Ctx() ctx: Context, @Root() accessUser: AccessUser) {
    return await ctx.svc(AccessUserService).getOtherIdentifiers(accessUser.internalId)
  }
}

@Resolver(of => AccessControlGroup)
export class AccessControlGroupResolver {
  @Query(returns => [AccessControlGroup], { description: 'This is where you get information about the authorization system. Each grant will be associated with one of these controlGroups, one or more controls in the group, and an optional set of tags. The tags are used to limit the scope of the grant.' })
  async controlGroups (@Ctx() ctx: Context) {
    return sortby(Object.keys(controlGroups).map(name => new AccessControlGroup(name)), 'title')
  }

  @FieldResolver(returns => [AccessControl], { description: 'A list of all possible controls for this controlGroup. Use this to populate the control dropdown when creating a grant.' })
  async controls (@Ctx() ctx: Context, @Root() controlGroup: AccessControlGroup) {
    const controls = controlGroups[controlGroup.name].controls
    return Object.keys(controls).map(name => new AccessControl(controlGroup.name, name, controls[name]))
  }
}

@Resolver(of => AccessTagCategory)
export class AccessTagCategoryResolver {
  @FieldResolver(returns => [AccessTag], { description: 'A list of all possible tags for this category. Use this to populate the tag dropdown when creating a grant.' })
  async tags (@Ctx() ctx: Context, @Root() tagCategory: AccessTagCategory) {
    return (await tagCategory.def.getTags?.())?.map(tag => new AccessTag(tag.value, tag.label, tag.description)) ?? []
  }
}
