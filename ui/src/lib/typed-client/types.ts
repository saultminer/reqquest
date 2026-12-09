export default {
    "scalars": [
        33,
        36,
        37,
        43,
        45,
        46,
        48,
        55,
        56,
        57,
        60,
        61,
        62,
        68,
        87,
        93,
        94,
        96
    ],
    "types": {
        "Access": {
            "applicantGuide": [
                48
            ],
            "createAppRequestOther": [
                48
            ],
            "createAppRequestSelf": [
                48
            ],
            "createPeriod": [
                48
            ],
            "createRole": [
                48
            ],
            "manageAnnouncements": [
                48
            ],
            "user": [
                17
            ],
            "viewAnnouncementManagement": [
                48
            ],
            "viewAppRequestList": [
                48
            ],
            "viewApplicantDashboard": [
                48
            ],
            "viewMetrics": [
                48
            ],
            "viewPeriodManagement": [
                48
            ],
            "viewReviewerInterface": [
                48
            ],
            "viewRoleManagement": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AccessControl": {
            "description": [
                96
            ],
            "name": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessControlGroup": {
            "controls": [
                1
            ],
            "description": [
                96
            ],
            "name": [
                96
            ],
            "tags": [
                15
            ],
            "title": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessGrantTag": {
            "category": [
                96
            ],
            "categoryLabel": [
                96
            ],
            "description": [
                96
            ],
            "label": [
                96
            ],
            "tag": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessRole": {
            "actions": [
                95
            ],
            "description": [
                96
            ],
            "grants": [
                6
            ],
            "groups": [
                10
            ],
            "id": [
                57
            ],
            "name": [
                96
            ],
            "scope": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleFilter": {
            "groups": [
                96
            ],
            "ids": [
                57
            ],
            "names": [
                96
            ],
            "scopes": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleGrant": {
            "actions": [
                7
            ],
            "allow": [
                48
            ],
            "controlGroup": [
                2
            ],
            "controls": [
                96
            ],
            "id": [
                57
            ],
            "tags": [
                3
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleGrantActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleGrantCreate": {
            "allow": [
                48
            ],
            "controlGroup": [
                96
            ],
            "controls": [
                96
            ],
            "tags": [
                16
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleGrantUpdate": {
            "allow": [
                48
            ],
            "controlGroup": [
                96
            ],
            "controls": [
                96
            ],
            "tags": [
                16
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleGroup": {
            "dateAdded": [
                55
            ],
            "dateCreated": [
                55
            ],
            "groupName": [
                96
            ],
            "managers": [
                11
            ],
            "roleId": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleGroupManager": {
            "email": [
                96
            ],
            "fullname": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleInput": {
            "description": [
                96
            ],
            "groups": [
                96
            ],
            "name": [
                96
            ],
            "scope": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessRoleValidatedResponse": {
            "accessRole": [
                4
            ],
            "messages": [
                67
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AccessTag": {
            "description": [
                96
            ],
            "label": [
                96
            ],
            "value": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessTagCategory": {
            "category": [
                96
            ],
            "description": [
                96
            ],
            "label": [
                96
            ],
            "listable": [
                48
            ],
            "tags": [
                14
            ],
            "__typename": [
                96
            ]
        },
        "AccessTagInput": {
            "category": [
                96
            ],
            "tag": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessUser": {
            "email": [
                96
            ],
            "fullname": [
                96
            ],
            "groups": [
                96
            ],
            "login": [
                57
            ],
            "otherIdentifiers": [
                20
            ],
            "otherInfo": [
                62
            ],
            "roles": [
                4
            ],
            "stillValid": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AccessUserCategoryInput": {
            "category": [
                57
            ],
            "tags": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "AccessUserFilter": {
            "logins": [
                57
            ],
            "otherCategoriesByLabel": [
                18
            ],
            "otherIdentifiers": [
                96
            ],
            "otherIdentifiersByLabel": [
                21
            ],
            "roles": [
                96
            ],
            "search": [
                96
            ],
            "self": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AccessUserIdentifier": {
            "id": [
                57
            ],
            "label": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AccessUserIdentifierInput": {
            "id": [
                57
            ],
            "label": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "Announcement": {
            "body": [
                96
            ],
            "enabled": [
                48
            ],
            "end": [
                55
            ],
            "id": [
                57
            ],
            "isActive": [
                48
            ],
            "link": [
                96
            ],
            "linkText": [
                96
            ],
            "start": [
                55
            ],
            "subject": [
                96
            ],
            "type": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AnnouncementFilters": {
            "active": [
                48
            ],
            "enabled": [
                48
            ],
            "ids": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "AnnouncementUpdate": {
            "body": [
                96
            ],
            "enabled": [
                48
            ],
            "end": [
                55
            ],
            "link": [
                96
            ],
            "linkText": [
                96
            ],
            "start": [
                55
            ],
            "subject": [
                96
            ],
            "type": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AppRequest": {
            "actions": [
                26
            ],
            "applicableActions": [
                29
            ],
            "applicant": [
                17
            ],
            "applications": [
                38,
                {
                    "programKeys": [
                        96,
                        "[String!]"
                    ]
                }
            ],
            "awaitingCorrection": [
                48
            ],
            "closedAt": [
                55
            ],
            "createdAt": [
                55
            ],
            "data": [
                62,
                {
                    "schemaVersion": [
                        96
                    ]
                }
            ],
            "dataVersion": [
                61
            ],
            "id": [
                57
            ],
            "indexCategories": [
                32,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "notes": [
                69,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "otherNotes": [
                69,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "period": [
                74
            ],
            "phase": [
                36
            ],
            "prompt": [
                90,
                {
                    "promptId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "status": [
                37
            ],
            "statusReason": [
                96
            ],
            "submittedAt": [
                55
            ],
            "updatedAt": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestActions": {
            "acceptOffer": [
                48
            ],
            "cancel": [
                48
            ],
            "close": [
                48
            ],
            "completeRequest": [
                48
            ],
            "completeReview": [
                48
            ],
            "createNote": [
                48
            ],
            "createPersistentNote": [
                48
            ],
            "reopen": [
                48
            ],
            "returnToApplicant": [
                48
            ],
            "returnToNonBlocking": [
                48
            ],
            "returnToOffer": [
                48
            ],
            "returnToReview": [
                48
            ],
            "review": [
                48
            ],
            "submit": [
                48
            ],
            "viewAcceptUI": [
                48
            ],
            "viewApplyUI": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestActivity": {
            "action": [
                96
            ],
            "appRequest": [
                25
            ],
            "createdAt": [
                55
            ],
            "data": [
                62
            ],
            "description": [
                96
            ],
            "id": [
                57
            ],
            "impersonatedBy": [
                17
            ],
            "user": [
                17
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestActivityFilters": {
            "actions": [
                96
            ],
            "appRequestIds": [
                57
            ],
            "happenedAfter": [
                55
            ],
            "happenedBefore": [
                55
            ],
            "impersonated": [
                48
            ],
            "impersonatedBy": [
                57
            ],
            "impersonatedUsers": [
                57
            ],
            "search": [
                96
            ],
            "users": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestApplicableActions": {
            "acceptOffer": [
                48
            ],
            "close": [
                48
            ],
            "completeRequest": [
                48
            ],
            "completeReview": [
                48
            ],
            "reopen": [
                48
            ],
            "returnToApplicant": [
                48
            ],
            "returnToNonBlocking": [
                48
            ],
            "returnToOffer": [
                48
            ],
            "returnToReview": [
                48
            ],
            "submit": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestApplicantCounts": {
            "firstTime": [
                61
            ],
            "returning": [
                61
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestFilter": {
            "applicationStatuses": [
                47
            ],
            "closed": [
                48
            ],
            "closedAfter": [
                55
            ],
            "closedBefore": [
                55
            ],
            "complete": [
                48
            ],
            "createdAfter": [
                55
            ],
            "createdBefore": [
                55
            ],
            "ids": [
                57
            ],
            "indexes": [
                34
            ],
            "logins": [
                57
            ],
            "own": [
                48
            ],
            "periodIds": [
                57
            ],
            "programKeys": [
                57
            ],
            "rescindedStatus": [
                45
            ],
            "reviewStarted": [
                48
            ],
            "search": [
                96
            ],
            "status": [
                37
            ],
            "submittedAfter": [
                55
            ],
            "submittedBefore": [
                55
            ],
            "updatedAfter": [
                55
            ],
            "updatedBefore": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestIndexCategory": {
            "appRequestListPriority": [
                56
            ],
            "applicantDashboardPriority": [
                56
            ],
            "category": [
                96
            ],
            "categoryLabel": [
                96
            ],
            "listFiltersPriority": [
                56
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                56
            ],
            "values": [
                59
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestIndexDestination": {},
        "AppRequestIndexFilter": {
            "category": [
                96
            ],
            "tags": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestNoteFilters": {
            "appRequestIds": [
                57
            ],
            "applicants": [
                96
            ],
            "ids": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "AppRequestPhase": {},
        "AppRequestStatus": {},
        "Application": {
            "actions": [
                39
            ],
            "applicantDescription": [
                96
            ],
            "awaitingCorrection": [
                48
            ],
            "completesAfterNonBlocking": [
                48
            ],
            "eligibilityDescription": [
                96
            ],
            "hiddenIneligiblePreSubmit": [
                48
            ],
            "id": [
                57
            ],
            "ineligiblePhase": [
                60
            ],
            "navTitle": [
                96
            ],
            "nextWorkflowStage": [
                82
            ],
            "phase": [
                43
            ],
            "previousWorkflowStage": [
                82
            ],
            "programKey": [
                96
            ],
            "requirements": [
                44
            ],
            "rescindedReason": [
                96
            ],
            "rescindedStatus": [
                45
            ],
            "restoredReason": [
                96
            ],
            "shortTitle": [
                96
            ],
            "status": [
                46
            ],
            "statusReason": [
                96
            ],
            "title": [
                96
            ],
            "workflowStage": [
                82
            ],
            "workflowStages": [
                82
            ],
            "__typename": [
                96
            ]
        },
        "ApplicationActions": {
            "advanceWorkflow": [
                48
            ],
            "completeApplication": [
                48
            ],
            "reopenApplication": [
                48
            ],
            "rescindApplication": [
                48
            ],
            "restoreApplication": [
                48
            ],
            "reverseWorkflow": [
                48
            ],
            "viewAsReviewer": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ApplicationMetric": {
            "approved": [
                56
            ],
            "closed": [
                56
            ],
            "denied": [
                56
            ],
            "entries": [
                41
            ],
            "rescinded": [
                56
            ],
            "started": [
                56
            ],
            "submitted": [
                56
            ],
            "toDecision": [
                42
            ],
            "toSubmit": [
                42
            ],
            "__typename": [
                96
            ]
        },
        "ApplicationMetricEntry": {
            "appRequestId": [
                57
            ],
            "applicantFullname": [
                96
            ],
            "applicantId": [
                57
            ],
            "applicantLogin": [
                96
            ],
            "applicationId": [
                57
            ],
            "closedAt": [
                55
            ],
            "createdAt": [
                55
            ],
            "ineligiblePhase": [
                96
            ],
            "periodCode": [
                96
            ],
            "periodId": [
                57
            ],
            "periodName": [
                96
            ],
            "phase": [
                96
            ],
            "programKey": [
                96
            ],
            "status": [
                96
            ],
            "submittedAt": [
                55
            ],
            "updatedAt": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "ApplicationMetricTiming": {
            "avg": [
                56
            ],
            "max": [
                56
            ],
            "min": [
                56
            ],
            "__typename": [
                96
            ]
        },
        "ApplicationPhase": {},
        "ApplicationRequirement": {
            "application": [
                38
            ],
            "blame": [
                96
            ],
            "blameFields": [
                89
            ],
            "configurationData": [
                62
            ],
            "description": [
                96
            ],
            "id": [
                57
            ],
            "key": [
                96
            ],
            "navTitle": [
                96
            ],
            "prompts": [
                90,
                {
                    "filter": [
                        92
                    ]
                }
            ],
            "smartTitle": [
                96
            ],
            "status": [
                93
            ],
            "statusReason": [
                96
            ],
            "title": [
                96
            ],
            "type": [
                94
            ],
            "workflowStage": [
                82
            ],
            "__typename": [
                96
            ]
        },
        "ApplicationRescindedStatus": {},
        "ApplicationStatus": {},
        "ApplicationStatusFilter": {
            "rescindedStatus": [
                45
            ],
            "status": [
                46
            ],
            "__typename": [
                96
            ]
        },
        "Boolean": {},
        "Category": {
            "category": [
                96
            ],
            "label": [
                96
            ],
            "tags": [
                50
            ],
            "useInFilters": [
                48
            ],
            "useInList": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "CategoryTag": {
            "label": [
                96
            ],
            "tag": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "Configuration": {
            "actions": [
                52
            ],
            "data": [
                62
            ],
            "fetchedData": [
                62
            ],
            "key": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "ConfigurationAccess": {
            "update": [
                48
            ],
            "view": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ConfigurationFilters": {
            "ids": [
                57
            ],
            "keys": [
                96
            ],
            "periodCodes": [
                96
            ],
            "periodIds": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "CorrectionCaused": {
            "holdsApplication": [
                48
            ],
            "otherProgramsHeld": [
                96
            ],
            "promptKey": [
                96
            ],
            "reason": [
                96
            ],
            "title": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "DateTime": {},
        "Float": {},
        "ID": {},
        "IndexCategory": {
            "appRequestListPriority": [
                56
            ],
            "applicantDashboardPriority": [
                56
            ],
            "category": [
                96
            ],
            "categoryLabel": [
                96
            ],
            "listFiltersPriority": [
                56
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                56
            ],
            "values": [
                59,
                {
                    "inUse": [
                        48
                    ],
                    "search": [
                        96
                    ]
                }
            ],
            "__typename": [
                96
            ]
        },
        "IndexValue": {
            "label": [
                96
            ],
            "value": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "IneligiblePhases": {},
        "Int": {},
        "JsonData": {},
        "MetricAccessUserFilters": {
            "fullnames": [
                96
            ],
            "ids": [
                57
            ],
            "logins": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "MetricApplicationFilters": {
            "applicants": [
                63
            ],
            "applicationIds": [
                57
            ],
            "closedAfterDateTime": [
                55
            ],
            "closedBeforeDateTime": [
                55
            ],
            "periods": [
                65
            ],
            "startedAfterDateTime": [
                55
            ],
            "startedBeforeDateTime": [
                55
            ],
            "submittedAfterDateTime": [
                55
            ],
            "submittedBeforeDateTime": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "MetricPeriodFilters": {
            "codes": [
                96
            ],
            "ids": [
                57
            ],
            "names": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "Mutation": {
            "acceptOffer": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "addNote": [
                100,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ],
                    "content": [
                        96,
                        "String!"
                    ],
                    "persistent": [
                        48
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "advanceWorkflow": [
                98,
                {
                    "applicationId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "cancelAppRequest": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ],
                    "dataVersion": [
                        61
                    ]
                }
            ],
            "closeAppRequest": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "completeApplication": [
                98,
                {
                    "applicationId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "completeRequest": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "completeReview": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "createAnnouncement": [
                97,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createAppRequest": [
                98,
                {
                    "login": [
                        96,
                        "String!"
                    ],
                    "periodId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createPeriod": [
                101,
                {
                    "copyPeriodId": [
                        96
                    ],
                    "period": [
                        81,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "deleteAnnouncement": [
                102,
                {
                    "announcementId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "deleteNote": [
                48,
                {
                    "noteId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "deletePeriod": [
                102,
                {
                    "periodId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "markPeriodReviewed": [
                101,
                {
                    "periodId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "reopenAppRequest": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "reopenApplication": [
                98,
                {
                    "applicationId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "rescind": [
                98,
                {
                    "applicationId": [
                        57,
                        "ID!"
                    ],
                    "reason": [
                        96,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "restore": [
                98,
                {
                    "applicationId": [
                        57,
                        "ID!"
                    ],
                    "reason": [
                        96,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "returnToApplicant": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "returnToNonBlocking": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "returnToOffer": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "returnToReview": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "reverseWorkflow": [
                98,
                {
                    "applicationId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "roleAddGrant": [
                13,
                {
                    "grant": [
                        8,
                        "AccessRoleGrantCreate!"
                    ],
                    "roleId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "roleCreate": [
                13,
                {
                    "copyRoleId": [
                        57
                    ],
                    "role": [
                        12,
                        "AccessRoleInput!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "roleDelete": [
                102,
                {
                    "roleId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "roleDeleteGrant": [
                13,
                {
                    "grantId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "roleUpdate": [
                13,
                {
                    "role": [
                        12,
                        "AccessRoleInput!"
                    ],
                    "roleId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "roleUpdateGrant": [
                13,
                {
                    "grant": [
                        9,
                        "AccessRoleGrantUpdate!"
                    ],
                    "grantId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "submitAppRequest": [
                98,
                {
                    "appRequestId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "togglePersistence": [
                100,
                {
                    "noteId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "updateAnnouncement": [
                97,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "announcementId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateConfiguration": [
                99,
                {
                    "data": [
                        62,
                        "JsonData!"
                    ],
                    "key": [
                        96,
                        "String!"
                    ],
                    "periodId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateNote": [
                100,
                {
                    "content": [
                        96,
                        "String!"
                    ],
                    "noteId": [
                        57,
                        "ID!"
                    ]
                }
            ],
            "updatePeriod": [
                101,
                {
                    "periodId": [
                        57,
                        "ID!"
                    ],
                    "update": [
                        81,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updatePeriodRequirement": [
                102,
                {
                    "disabled": [
                        48,
                        "Boolean!"
                    ],
                    "periodId": [
                        96,
                        "String!"
                    ],
                    "requirementKey": [
                        96,
                        "String!"
                    ]
                }
            ],
            "updatePrompt": [
                98,
                {
                    "data": [
                        62,
                        "JsonData!"
                    ],
                    "dataVersion": [
                        61
                    ],
                    "overrideInvalidated": [
                        48
                    ],
                    "promptId": [
                        57,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "__typename": [
                96
            ]
        },
        "MutationMessage": {
            "arg": [
                96
            ],
            "message": [
                96
            ],
            "type": [
                68
            ],
            "__typename": [
                96
            ]
        },
        "MutationMessageType": {},
        "Note": {
            "actions": [
                70
            ],
            "appRequest": [
                25
            ],
            "author": [
                17
            ],
            "content": [
                96
            ],
            "createdAt": [
                55
            ],
            "id": [
                57
            ],
            "persistent": [
                48
            ],
            "updatedAt": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "NoteActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "updatePersistent": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "Pagination": {
            "page": [
                61
            ],
            "perPage": [
                61
            ],
            "__typename": [
                96
            ]
        },
        "PaginationInfoWithTotalItems": {
            "categories": [
                49
            ],
            "currentPage": [
                56
            ],
            "hasNextPage": [
                48
            ],
            "perPage": [
                56
            ],
            "totalItems": [
                56
            ],
            "__typename": [
                96
            ]
        },
        "PaginationResponse": {
            "accessUsers": [
                72
            ],
            "appRequests": [
                72
            ],
            "appRequestsActivity": [
                72
            ],
            "__typename": [
                96
            ]
        },
        "Period": {
            "actions": [
                75
            ],
            "archiveDate": [
                55
            ],
            "closeDate": [
                55
            ],
            "code": [
                96
            ],
            "configurations": [
                51,
                {
                    "filter": [
                        53
                    ]
                }
            ],
            "id": [
                57
            ],
            "name": [
                96
            ],
            "openDate": [
                55
            ],
            "programs": [
                77
            ],
            "prompts": [
                80
            ],
            "requirements": [
                79
            ],
            "reviewed": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "PeriodActions": {
            "createAppRequest": [
                48
            ],
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "PeriodFilters": {
            "archiveAfter": [
                55
            ],
            "archiveBefore": [
                55
            ],
            "closesAfter": [
                55
            ],
            "closesBefore": [
                55
            ],
            "codes": [
                96
            ],
            "ids": [
                57
            ],
            "names": [
                96
            ],
            "openNow": [
                48
            ],
            "opensAfter": [
                55
            ],
            "opensBefore": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "PeriodProgram": {
            "actions": [
                78
            ],
            "applicantDescription": [
                96
            ],
            "configuration": [
                51
            ],
            "eligibilityDescription": [
                96
            ],
            "enabled": [
                48
            ],
            "key": [
                57
            ],
            "navTitle": [
                96
            ],
            "period": [
                74
            ],
            "requirements": [
                79
            ],
            "shortTitle": [
                96
            ],
            "title": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "PeriodProgramActions": {
            "configure": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "PeriodProgramRequirement": {
            "configuration": [
                51
            ],
            "description": [
                96
            ],
            "enabled": [
                48
            ],
            "key": [
                96
            ],
            "navTitle": [
                96
            ],
            "prompts": [
                80
            ],
            "title": [
                96
            ],
            "type": [
                94
            ],
            "__typename": [
                96
            ]
        },
        "PeriodPrompt": {
            "configuration": [
                51
            ],
            "description": [
                96
            ],
            "key": [
                96
            ],
            "navTitle": [
                96
            ],
            "periodId": [
                96
            ],
            "title": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "PeriodUpdate": {
            "archiveDate": [
                55
            ],
            "closeDate": [
                55
            ],
            "code": [
                96
            ],
            "name": [
                96
            ],
            "openDate": [
                55
            ],
            "__typename": [
                96
            ]
        },
        "PeriodWorkflowStage": {
            "blocking": [
                48
            ],
            "key": [
                96
            ],
            "title": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "Program": {
            "applicantDescription": [
                96
            ],
            "eligibilityDescription": [
                96
            ],
            "key": [
                57
            ],
            "navTitle": [
                96
            ],
            "shortTitle": [
                96
            ],
            "title": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "ProgramFilters": {
            "keys": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "PromptFieldReason": {
            "fields": [
                96
            ],
            "message": [
                96
            ],
            "status": [
                93
            ],
            "__typename": [
                96
            ]
        },
        "PromptStatusReason": {
            "blamed": [
                48
            ],
            "fieldReasons": [
                85
            ],
            "programName": [
                96
            ],
            "status": [
                93
            ],
            "statusReason": [
                96
            ],
            "__typename": [
                96
            ]
        },
        "PromptVisibility": {},
        "Query": {
            "access": [
                0
            ],
            "accessUsers": [
                17,
                {
                    "filter": [
                        19
                    ],
                    "paged": [
                        71
                    ]
                }
            ],
            "announcements": [
                22,
                {
                    "filter": [
                        23
                    ]
                }
            ],
            "appRequestActivity": [
                27,
                {
                    "filters": [
                        28
                    ],
                    "id": [
                        96,
                        "String!"
                    ],
                    "paged": [
                        71
                    ]
                }
            ],
            "appRequestActivityActions": [
                96,
                {
                    "id": [
                        96,
                        "String!"
                    ]
                }
            ],
            "appRequestActivityUsers": [
                17,
                {
                    "id": [
                        96,
                        "String!"
                    ]
                }
            ],
            "appRequestIndexes": [
                58,
                {
                    "categories": [
                        96,
                        "[String!]"
                    ],
                    "for": [
                        33
                    ]
                }
            ],
            "appRequests": [
                25,
                {
                    "filter": [
                        31
                    ],
                    "paged": [
                        71
                    ]
                }
            ],
            "applicationMetrics": [
                40,
                {
                    "filter": [
                        64
                    ]
                }
            ],
            "controlGroups": [
                2
            ],
            "countAppRequestApplicants": [
                30,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "countAppRequests": [
                61,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "pageInfo": [
                73
            ],
            "periods": [
                74,
                {
                    "filter": [
                        76
                    ]
                }
            ],
            "programs": [
                83,
                {
                    "filter": [
                        84
                    ]
                }
            ],
            "roles": [
                4,
                {
                    "filter": [
                        5
                    ]
                }
            ],
            "scopes": [
                96
            ],
            "userIndexes": [
                58,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "__typename": [
                96
            ]
        },
        "RequirementBlame": {
            "fields": [
                96
            ],
            "message": [
                96
            ],
            "promptKey": [
                96
            ],
            "status": [
                93
            ],
            "__typename": [
                96
            ]
        },
        "RequirementPrompt": {
            "actions": [
                91
            ],
            "answered": [
                48
            ],
            "awaitingCorrection": [
                48
            ],
            "configurationData": [
                62
            ],
            "correctionsCaused": [
                54
            ],
            "data": [
                62,
                {
                    "schemaVersion": [
                        96
                    ]
                }
            ],
            "description": [
                96
            ],
            "fetchedData": [
                62,
                {
                    "schemaVersion": [
                        96
                    ]
                }
            ],
            "gatheredConfigData": [
                62
            ],
            "hasSavedData": [
                48
            ],
            "id": [
                57
            ],
            "invalidated": [
                48
            ],
            "invalidatedByPromptKey": [
                96
            ],
            "invalidatedReason": [
                96
            ],
            "key": [
                96
            ],
            "moot": [
                48
            ],
            "navTitle": [
                96
            ],
            "noDisplay": [
                48
            ],
            "optOut": [
                48
            ],
            "preloadData": [
                62,
                {
                    "schemaVersion": [
                        96
                    ]
                }
            ],
            "prestageData": [
                62,
                {
                    "schemaVersion": [
                        96
                    ]
                }
            ],
            "requirement": [
                44
            ],
            "title": [
                96
            ],
            "visibility": [
                87
            ],
            "__typename": [
                96
            ]
        },
        "RequirementPromptActions": {
            "update": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "RequirementPromptFilter": {
            "answered": [
                48
            ],
            "appRequestIds": [
                57
            ],
            "applicationIds": [
                57
            ],
            "ids": [
                57
            ],
            "promptKeys": [
                96
            ],
            "reachable": [
                48
            ],
            "requirementIds": [
                57
            ],
            "__typename": [
                96
            ]
        },
        "RequirementStatus": {},
        "RequirementType": {},
        "RoleActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "String": {},
        "ValidatedAnnouncementResponse": {
            "announcement": [
                22
            ],
            "messages": [
                67
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ValidatedAppRequestResponse": {
            "appRequest": [
                25
            ],
            "messages": [
                67
            ],
            "statusReasons": [
                86
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ValidatedConfigurationResponse": {
            "configuration": [
                51
            ],
            "messages": [
                67
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ValidatedNoteResponse": {
            "messages": [
                67
            ],
            "note": [
                69
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ValidatedPeriodResponse": {
            "messages": [
                67
            ],
            "period": [
                74
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        },
        "ValidatedResponse": {
            "messages": [
                67
            ],
            "success": [
                48
            ],
            "__typename": [
                96
            ]
        }
    }
}