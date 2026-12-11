import { createPeriod, DatabaseMigration, AccessDatabase, markPeriodReviewed, createAppRequest, updateAppRequestData, submitAppRequest, addAppRequestNote } from '@reqquest/api'
import { DateTime } from 'luxon'

export const simpleTestMigrations: DatabaseMigration[] = [
  {
    id: '30250430210000',
    execute: async (db, installTestData) => {
      if (!installTestData) return
      await AccessDatabase.upsertAccessUser({ login: 'applicant', fullname: 'Test Applicant 1', groups: ['applicants'] })
      const applicant = await db.getrow<{ id: number, login: string }>('SELECT * FROM accessUsers WHERE login = ?', ['applicant'])
      if (!applicant) return
      const periodId = await createPeriod({ name: '2025', code: '2025 Sem 1', openDate: DateTime.fromFormat('20250101080000', 'yyyyMMddHHmmss') })
      await markPeriodReviewed(periodId)
    }
  },
  {
    id: '30250722104300', // test support
    execute: async (db, installTestData) => {
      if (!installTestData) return
      await AccessDatabase.upsertAccessUser({ login: 'admin01', fullname: 'Admin 01 full name prior to upsert', groups: ['administrators'] })
      const su01 = await db.getrow<{ id: number, login: string }>('SELECT * FROM accessUsers WHERE login = ?', ['su01'])

      // Note: cloned from access.seed implementation to support creation of su style account in demos
      type AccessRoleGrantDefinition<AdditionalControlGroups = unknown, AdditionalControls = unknown> = {
        [roleName: string]: {
          scope?: string
          description?: string
          groups: string[]
          grants: {
            controlGroup: string
            controls: string[]
            allow: boolean
          }[]
        }
      }
      const rqAccessSeed: AccessRoleGrantDefinition = {
        Su: {
          description: 'This role is a super user role to assist in validation and development of automated test tasks (seeded via testdata.ts)',
          groups: ['sudoers'],
          grants: [
            { controlGroup: 'AppRequestOwn', controls: ['create', 'cancel', 'uncancel'], allow: true },
            { controlGroup: 'AppRequestOwnReview', controls: ['withdraw', 'unwithdraw'], allow: true },
            { controlGroup: 'AppRequest', controls: ['review', 'return', 'reclaim', 'request_corrections', 'reopen', 'close', 'offer'], allow: true },
            { controlGroup: 'AppRequestPreReview', controls: ['create', 'uncancel'], allow: true },
            { controlGroup: 'PromptAnswer', controls: ['view', 'update'], allow: true },
            { controlGroup: 'ApplicationRequirement', controls: ['view'], allow: true },
            { controlGroup: 'Application', controls: ['view'], allow: true },
            { controlGroup: 'Period', controls: ['view', 'view_configuration', 'create', 'update', 'delete'], allow: true },
            { controlGroup: 'Program', controls: ['view', 'configure', 'disable'], allow: true },
            { controlGroup: 'Prompt', controls: ['view', 'configure'], allow: true },
            { controlGroup: 'Requirement', controls: ['view', 'configure', 'disable'], allow: true },
            { controlGroup: 'Role', controls: ['view', 'create', 'update', 'delete'], allow: true }
          ]
        }
      }
      for (const [name, roleDef] of Object.entries(rqAccessSeed)) {
        const roleId = await db.insert('INSERT INTO accessRoles (name, scope, description) VALUES (?, ?, ?)', [name, roleDef.scope, roleDef.description])
        const ibinds: any[] = []
        await db.insert(`INSERT INTO accessRoleGroups (roleId, groupName) VALUES ${db.in(ibinds, roleDef.groups.map(g => [roleId, g]))}`, ibinds)

        for (const grant of roleDef.grants) {
          const grantId = await db.insert('INSERT INTO accessRoleGrants (roleId, controlGroup, allow) VALUES (?, ?, ?)', [
            roleId,
            grant.controlGroup,
            grant.allow
          ])
          for (const control of grant.controls) {
            const controlId = await db.insert('INSERT INTO accessRoleGrantControls (grantId, control) VALUES (?, ?)', [
              grantId,
              control
            ])
          }
        }
      }
    }
  }, {
    id: '30260211120000',
    execute: async (db, installTestData) => {
      if (!installTestData) return
      const periodId = await db.getval<number>('SELECT id FROM periods')
      for (let i = 10; i < 50; i++) {
        const applicant = await AccessDatabase.upsertAccessUser({ login: `applicant${i}`, fullname: `Test Applicant ${i}`, groups: ['applicants'] })
        const appReqId = await createAppRequest(periodId!, applicant.internalId)
        await updateAppRequestData(appReqId, {
          state_resident_prompt: {
            residentOfRequiredState: true,
            firstName: 'Prospective',
            lastName: 'Owner',
            streetAddress: '123 Example St',
            city: 'Somewhere',
            zipCode: '12345',
            residentIdDoc: {
              shasum: 'fake-shasum-for-testing',
              filename: 'id-doc.pdf',
              mimetype: 'application/pdf'
            }
          },
          savedAtVersion: '20240101000000'
        })
        if (i % 2 === 0) await submitAppRequest(appReqId)
      }
    }
  }, {
    id: '30260414120000',
    execute: async (db, installTestData) => {
      if (!installTestData) return
      const reviewer1 = await AccessDatabase.upsertAccessUser({ login: 'reviewer1', fullname: 'Rachel Reviewer', groups: ['sudoers'] })
      const reviewer2 = await AccessDatabase.upsertAccessUser({ login: 'reviewer2', fullname: 'Robert Reviewer', groups: ['sudoers'] })
      const reviewers = [reviewer1, reviewer2]
      const noteTexts = [
        'Applicant submitted all required documentation on time. <b>Bold</b>. https://www.txst.edu/.',
        'Residency verification looks good — ID matches the address provided.',
        'Had a phone conversation with applicant to clarify employment details.',
        "Supervisor confirmed applicant's work history via email.",
        'Financial documents are consistent with what was reported on the application.',
        "Flagging this for a second review — some of the dates don't line up.",
        'Second review complete. Dates were off due to a calendar year vs. fiscal year mixup. All clear.',
        'Applicant called to ask about timeline. Let them know we are still processing.',
        "Verified enrollment status with registrar's office.",
        'All checks passed. This application is ready for final approval.'
      ]
      for (let i = 0; i < noteTexts.length; i++) {
        await addAppRequestNote(1, reviewers[i % 2].internalId, `${noteTexts[i]}`)
      }
    }
  }
]
