export default {
    "scalars": [
        33,
        36,
        37,
        43,
        45,
        46,
        48,
        54,
        55,
        56,
        59,
        60,
        61,
        67,
        86,
        92,
        93,
        95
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
                95
            ]
        },
        "AccessControl": {
            "description": [
                95
            ],
            "name": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessControlGroup": {
            "controls": [
                1
            ],
            "description": [
                95
            ],
            "name": [
                95
            ],
            "tags": [
                15
            ],
            "title": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessGrantTag": {
            "category": [
                95
            ],
            "categoryLabel": [
                95
            ],
            "description": [
                95
            ],
            "label": [
                95
            ],
            "tag": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessRole": {
            "actions": [
                94
            ],
            "description": [
                95
            ],
            "grants": [
                6
            ],
            "groups": [
                10
            ],
            "id": [
                56
            ],
            "name": [
                95
            ],
            "scope": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessRoleFilter": {
            "groups": [
                95
            ],
            "ids": [
                56
            ],
            "names": [
                95
            ],
            "scopes": [
                95
            ],
            "__typename": [
                95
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
                95
            ],
            "id": [
                56
            ],
            "tags": [
                3
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "AccessRoleGrantCreate": {
            "allow": [
                48
            ],
            "controlGroup": [
                95
            ],
            "controls": [
                95
            ],
            "tags": [
                16
            ],
            "__typename": [
                95
            ]
        },
        "AccessRoleGrantUpdate": {
            "allow": [
                48
            ],
            "controlGroup": [
                95
            ],
            "controls": [
                95
            ],
            "tags": [
                16
            ],
            "__typename": [
                95
            ]
        },
        "AccessRoleGroup": {
            "dateAdded": [
                54
            ],
            "dateCreated": [
                54
            ],
            "groupName": [
                95
            ],
            "managers": [
                11
            ],
            "roleId": [
                56
            ],
            "__typename": [
                95
            ]
        },
        "AccessRoleGroupManager": {
            "email": [
                95
            ],
            "fullname": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessRoleInput": {
            "description": [
                95
            ],
            "groups": [
                95
            ],
            "name": [
                95
            ],
            "scope": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessRoleValidatedResponse": {
            "accessRole": [
                4
            ],
            "messages": [
                66
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "AccessTag": {
            "description": [
                95
            ],
            "label": [
                95
            ],
            "value": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessTagCategory": {
            "category": [
                95
            ],
            "description": [
                95
            ],
            "label": [
                95
            ],
            "listable": [
                48
            ],
            "tags": [
                14
            ],
            "__typename": [
                95
            ]
        },
        "AccessTagInput": {
            "category": [
                95
            ],
            "tag": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessUser": {
            "email": [
                95
            ],
            "fullname": [
                95
            ],
            "groups": [
                95
            ],
            "login": [
                56
            ],
            "otherIdentifiers": [
                20
            ],
            "otherInfo": [
                61
            ],
            "roles": [
                4
            ],
            "stillValid": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "AccessUserCategoryInput": {
            "category": [
                56
            ],
            "tags": [
                56
            ],
            "__typename": [
                95
            ]
        },
        "AccessUserFilter": {
            "logins": [
                56
            ],
            "otherCategoriesByLabel": [
                18
            ],
            "otherIdentifiers": [
                95
            ],
            "otherIdentifiersByLabel": [
                21
            ],
            "roles": [
                95
            ],
            "search": [
                95
            ],
            "self": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "AccessUserIdentifier": {
            "id": [
                56
            ],
            "label": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AccessUserIdentifierInput": {
            "id": [
                56
            ],
            "label": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "Announcement": {
            "body": [
                95
            ],
            "enabled": [
                48
            ],
            "end": [
                54
            ],
            "id": [
                56
            ],
            "isActive": [
                48
            ],
            "link": [
                95
            ],
            "linkText": [
                95
            ],
            "start": [
                54
            ],
            "subject": [
                95
            ],
            "type": [
                95
            ],
            "__typename": [
                95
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
                56
            ],
            "__typename": [
                95
            ]
        },
        "AnnouncementUpdate": {
            "body": [
                95
            ],
            "enabled": [
                48
            ],
            "end": [
                54
            ],
            "link": [
                95
            ],
            "linkText": [
                95
            ],
            "start": [
                54
            ],
            "subject": [
                95
            ],
            "type": [
                95
            ],
            "__typename": [
                95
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
                        95,
                        "[String!]"
                    ]
                }
            ],
            "awaitingCorrection": [
                48
            ],
            "closedAt": [
                54
            ],
            "createdAt": [
                54
            ],
            "data": [
                61,
                {
                    "schemaVersion": [
                        95
                    ]
                }
            ],
            "dataVersion": [
                60
            ],
            "id": [
                56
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
                68,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "otherNotes": [
                68,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "period": [
                73
            ],
            "phase": [
                36
            ],
            "prompt": [
                89,
                {
                    "promptId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "status": [
                37
            ],
            "statusReason": [
                95
            ],
            "submittedAt": [
                54
            ],
            "updatedAt": [
                54
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "AppRequestActivity": {
            "action": [
                95
            ],
            "appRequest": [
                25
            ],
            "createdAt": [
                54
            ],
            "data": [
                61
            ],
            "description": [
                95
            ],
            "id": [
                56
            ],
            "impersonatedBy": [
                17
            ],
            "user": [
                17
            ],
            "__typename": [
                95
            ]
        },
        "AppRequestActivityFilters": {
            "actions": [
                95
            ],
            "appRequestIds": [
                56
            ],
            "happenedAfter": [
                54
            ],
            "happenedBefore": [
                54
            ],
            "impersonated": [
                48
            ],
            "impersonatedBy": [
                56
            ],
            "impersonatedUsers": [
                56
            ],
            "search": [
                95
            ],
            "users": [
                56
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "AppRequestApplicantCounts": {
            "firstTime": [
                60
            ],
            "returning": [
                60
            ],
            "__typename": [
                95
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
                54
            ],
            "closedBefore": [
                54
            ],
            "complete": [
                48
            ],
            "createdAfter": [
                54
            ],
            "createdBefore": [
                54
            ],
            "ids": [
                56
            ],
            "indexes": [
                34
            ],
            "logins": [
                56
            ],
            "own": [
                48
            ],
            "periodIds": [
                56
            ],
            "programKeys": [
                56
            ],
            "rescindedStatus": [
                45
            ],
            "reviewStarted": [
                48
            ],
            "search": [
                95
            ],
            "status": [
                37
            ],
            "submittedAfter": [
                54
            ],
            "submittedBefore": [
                54
            ],
            "updatedAfter": [
                54
            ],
            "updatedBefore": [
                54
            ],
            "__typename": [
                95
            ]
        },
        "AppRequestIndexCategory": {
            "appRequestListPriority": [
                55
            ],
            "applicantDashboardPriority": [
                55
            ],
            "category": [
                95
            ],
            "categoryLabel": [
                95
            ],
            "listFiltersPriority": [
                55
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                55
            ],
            "values": [
                58
            ],
            "__typename": [
                95
            ]
        },
        "AppRequestIndexDestination": {},
        "AppRequestIndexFilter": {
            "category": [
                95
            ],
            "tags": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "AppRequestNoteFilters": {
            "appRequestIds": [
                56
            ],
            "applicants": [
                95
            ],
            "ids": [
                56
            ],
            "__typename": [
                95
            ]
        },
        "AppRequestPhase": {},
        "AppRequestStatus": {},
        "Application": {
            "actions": [
                39
            ],
            "applicantDescription": [
                95
            ],
            "awaitingCorrection": [
                48
            ],
            "completesAfterNonBlocking": [
                48
            ],
            "eligibilityDescription": [
                95
            ],
            "hiddenIneligiblePreSubmit": [
                48
            ],
            "id": [
                56
            ],
            "ineligiblePhase": [
                59
            ],
            "navTitle": [
                95
            ],
            "nextWorkflowStage": [
                81
            ],
            "phase": [
                43
            ],
            "previousWorkflowStage": [
                81
            ],
            "programKey": [
                95
            ],
            "requirements": [
                44
            ],
            "rescindedReason": [
                95
            ],
            "rescindedStatus": [
                45
            ],
            "restoredReason": [
                95
            ],
            "shortTitle": [
                95
            ],
            "status": [
                46
            ],
            "statusReason": [
                95
            ],
            "title": [
                95
            ],
            "workflowStage": [
                81
            ],
            "workflowStages": [
                81
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "ApplicationMetric": {
            "approved": [
                55
            ],
            "closed": [
                55
            ],
            "denied": [
                55
            ],
            "entries": [
                41
            ],
            "rescinded": [
                55
            ],
            "started": [
                55
            ],
            "submitted": [
                55
            ],
            "toDecision": [
                42
            ],
            "toSubmit": [
                42
            ],
            "__typename": [
                95
            ]
        },
        "ApplicationMetricEntry": {
            "appRequestId": [
                56
            ],
            "applicantFullname": [
                95
            ],
            "applicantId": [
                56
            ],
            "applicantLogin": [
                95
            ],
            "applicationId": [
                56
            ],
            "closedAt": [
                54
            ],
            "createdAt": [
                54
            ],
            "ineligiblePhase": [
                95
            ],
            "periodCode": [
                95
            ],
            "periodId": [
                56
            ],
            "periodName": [
                95
            ],
            "phase": [
                95
            ],
            "programKey": [
                95
            ],
            "status": [
                95
            ],
            "submittedAt": [
                54
            ],
            "updatedAt": [
                54
            ],
            "__typename": [
                95
            ]
        },
        "ApplicationMetricTiming": {
            "avg": [
                55
            ],
            "max": [
                55
            ],
            "min": [
                55
            ],
            "__typename": [
                95
            ]
        },
        "ApplicationPhase": {},
        "ApplicationRequirement": {
            "application": [
                38
            ],
            "blame": [
                95
            ],
            "blameFields": [
                88
            ],
            "configurationData": [
                61
            ],
            "description": [
                95
            ],
            "id": [
                56
            ],
            "key": [
                95
            ],
            "navTitle": [
                95
            ],
            "prompts": [
                89,
                {
                    "filter": [
                        91
                    ]
                }
            ],
            "smartTitle": [
                95
            ],
            "status": [
                92
            ],
            "statusReason": [
                95
            ],
            "title": [
                95
            ],
            "type": [
                93
            ],
            "workflowStage": [
                81
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "Boolean": {},
        "Category": {
            "category": [
                95
            ],
            "label": [
                95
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
                95
            ]
        },
        "CategoryTag": {
            "label": [
                95
            ],
            "tag": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "Configuration": {
            "actions": [
                52
            ],
            "data": [
                61
            ],
            "fetchedData": [
                61
            ],
            "key": [
                95
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "ConfigurationFilters": {
            "ids": [
                56
            ],
            "keys": [
                95
            ],
            "periodCodes": [
                95
            ],
            "periodIds": [
                56
            ],
            "__typename": [
                95
            ]
        },
        "DateTime": {},
        "Float": {},
        "ID": {},
        "IndexCategory": {
            "appRequestListPriority": [
                55
            ],
            "applicantDashboardPriority": [
                55
            ],
            "category": [
                95
            ],
            "categoryLabel": [
                95
            ],
            "listFiltersPriority": [
                55
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                55
            ],
            "values": [
                58,
                {
                    "inUse": [
                        48
                    ],
                    "search": [
                        95
                    ]
                }
            ],
            "__typename": [
                95
            ]
        },
        "IndexValue": {
            "label": [
                95
            ],
            "value": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "IneligiblePhases": {},
        "Int": {},
        "JsonData": {},
        "MetricAccessUserFilters": {
            "fullnames": [
                95
            ],
            "ids": [
                56
            ],
            "logins": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "MetricApplicationFilters": {
            "applicants": [
                62
            ],
            "applicationIds": [
                56
            ],
            "closedAfterDateTime": [
                54
            ],
            "closedBeforeDateTime": [
                54
            ],
            "periods": [
                64
            ],
            "startedAfterDateTime": [
                54
            ],
            "startedBeforeDateTime": [
                54
            ],
            "submittedAfterDateTime": [
                54
            ],
            "submittedBeforeDateTime": [
                54
            ],
            "__typename": [
                95
            ]
        },
        "MetricPeriodFilters": {
            "codes": [
                95
            ],
            "ids": [
                56
            ],
            "names": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "Mutation": {
            "acceptOffer": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "addNote": [
                99,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ],
                    "content": [
                        95,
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
                97,
                {
                    "applicationId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "cancelAppRequest": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ],
                    "dataVersion": [
                        60
                    ]
                }
            ],
            "closeAppRequest": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "completeApplication": [
                97,
                {
                    "applicationId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "completeRequest": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "completeReview": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "createAnnouncement": [
                96,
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
                97,
                {
                    "login": [
                        95,
                        "String!"
                    ],
                    "periodId": [
                        56,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createPeriod": [
                100,
                {
                    "copyPeriodId": [
                        95
                    ],
                    "period": [
                        80,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "deleteAnnouncement": [
                101,
                {
                    "announcementId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "deleteNote": [
                48,
                {
                    "noteId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "deletePeriod": [
                101,
                {
                    "periodId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "markPeriodReviewed": [
                100,
                {
                    "periodId": [
                        56,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "reopenAppRequest": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "reopenApplication": [
                97,
                {
                    "applicationId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "rescind": [
                97,
                {
                    "applicationId": [
                        56,
                        "ID!"
                    ],
                    "reason": [
                        95,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "restore": [
                97,
                {
                    "applicationId": [
                        56,
                        "ID!"
                    ],
                    "reason": [
                        95,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "returnToApplicant": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "returnToNonBlocking": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "returnToOffer": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "returnToReview": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "reverseWorkflow": [
                97,
                {
                    "applicationId": [
                        56,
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
                        56,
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
                        56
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
                101,
                {
                    "roleId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "roleDeleteGrant": [
                13,
                {
                    "grantId": [
                        56,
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
                        56,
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
                        56,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "submitAppRequest": [
                97,
                {
                    "appRequestId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "togglePersistence": [
                99,
                {
                    "noteId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "updateAnnouncement": [
                96,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "announcementId": [
                        56,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateConfiguration": [
                98,
                {
                    "data": [
                        61,
                        "JsonData!"
                    ],
                    "key": [
                        95,
                        "String!"
                    ],
                    "periodId": [
                        56,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateNote": [
                99,
                {
                    "content": [
                        95,
                        "String!"
                    ],
                    "noteId": [
                        56,
                        "ID!"
                    ]
                }
            ],
            "updatePeriod": [
                100,
                {
                    "periodId": [
                        56,
                        "ID!"
                    ],
                    "update": [
                        80,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updatePeriodRequirement": [
                101,
                {
                    "disabled": [
                        48,
                        "Boolean!"
                    ],
                    "periodId": [
                        95,
                        "String!"
                    ],
                    "requirementKey": [
                        95,
                        "String!"
                    ]
                }
            ],
            "updatePrompt": [
                97,
                {
                    "data": [
                        61,
                        "JsonData!"
                    ],
                    "dataVersion": [
                        60
                    ],
                    "overrideInvalidated": [
                        48
                    ],
                    "promptId": [
                        56,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "__typename": [
                95
            ]
        },
        "MutationMessage": {
            "arg": [
                95
            ],
            "message": [
                95
            ],
            "type": [
                67
            ],
            "__typename": [
                95
            ]
        },
        "MutationMessageType": {},
        "Note": {
            "actions": [
                69
            ],
            "appRequest": [
                25
            ],
            "author": [
                17
            ],
            "content": [
                95
            ],
            "createdAt": [
                54
            ],
            "id": [
                56
            ],
            "persistent": [
                48
            ],
            "updatedAt": [
                54
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "Pagination": {
            "page": [
                60
            ],
            "perPage": [
                60
            ],
            "__typename": [
                95
            ]
        },
        "PaginationInfoWithTotalItems": {
            "categories": [
                49
            ],
            "currentPage": [
                55
            ],
            "hasNextPage": [
                48
            ],
            "perPage": [
                55
            ],
            "totalItems": [
                55
            ],
            "__typename": [
                95
            ]
        },
        "PaginationResponse": {
            "accessUsers": [
                71
            ],
            "appRequests": [
                71
            ],
            "appRequestsActivity": [
                71
            ],
            "__typename": [
                95
            ]
        },
        "Period": {
            "actions": [
                74
            ],
            "archiveDate": [
                54
            ],
            "closeDate": [
                54
            ],
            "code": [
                95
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
                56
            ],
            "name": [
                95
            ],
            "openDate": [
                54
            ],
            "programs": [
                76
            ],
            "prompts": [
                79
            ],
            "requirements": [
                78
            ],
            "reviewed": [
                48
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "PeriodFilters": {
            "archiveAfter": [
                54
            ],
            "archiveBefore": [
                54
            ],
            "closesAfter": [
                54
            ],
            "closesBefore": [
                54
            ],
            "codes": [
                95
            ],
            "ids": [
                56
            ],
            "names": [
                95
            ],
            "openNow": [
                48
            ],
            "opensAfter": [
                54
            ],
            "opensBefore": [
                54
            ],
            "__typename": [
                95
            ]
        },
        "PeriodProgram": {
            "actions": [
                77
            ],
            "applicantDescription": [
                95
            ],
            "configuration": [
                51
            ],
            "eligibilityDescription": [
                95
            ],
            "enabled": [
                48
            ],
            "key": [
                56
            ],
            "navTitle": [
                95
            ],
            "period": [
                73
            ],
            "requirements": [
                78
            ],
            "shortTitle": [
                95
            ],
            "title": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "PeriodProgramActions": {
            "configure": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "PeriodProgramRequirement": {
            "configuration": [
                51
            ],
            "description": [
                95
            ],
            "enabled": [
                48
            ],
            "key": [
                95
            ],
            "navTitle": [
                95
            ],
            "prompts": [
                79
            ],
            "title": [
                95
            ],
            "type": [
                93
            ],
            "__typename": [
                95
            ]
        },
        "PeriodPrompt": {
            "configuration": [
                51
            ],
            "description": [
                95
            ],
            "key": [
                95
            ],
            "navTitle": [
                95
            ],
            "periodId": [
                95
            ],
            "title": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "PeriodUpdate": {
            "archiveDate": [
                54
            ],
            "closeDate": [
                54
            ],
            "code": [
                95
            ],
            "name": [
                95
            ],
            "openDate": [
                54
            ],
            "__typename": [
                95
            ]
        },
        "PeriodWorkflowStage": {
            "blocking": [
                48
            ],
            "key": [
                95
            ],
            "title": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "Program": {
            "applicantDescription": [
                95
            ],
            "eligibilityDescription": [
                95
            ],
            "key": [
                56
            ],
            "navTitle": [
                95
            ],
            "shortTitle": [
                95
            ],
            "title": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "ProgramFilters": {
            "keys": [
                95
            ],
            "__typename": [
                95
            ]
        },
        "PromptFieldReason": {
            "fields": [
                95
            ],
            "message": [
                95
            ],
            "status": [
                92
            ],
            "__typename": [
                95
            ]
        },
        "PromptStatusReason": {
            "blamed": [
                48
            ],
            "fieldReasons": [
                84
            ],
            "programName": [
                95
            ],
            "status": [
                92
            ],
            "statusReason": [
                95
            ],
            "__typename": [
                95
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
                        70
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
                        95,
                        "String!"
                    ],
                    "paged": [
                        70
                    ]
                }
            ],
            "appRequestActivityActions": [
                95,
                {
                    "id": [
                        95,
                        "String!"
                    ]
                }
            ],
            "appRequestActivityUsers": [
                17,
                {
                    "id": [
                        95,
                        "String!"
                    ]
                }
            ],
            "appRequestIndexes": [
                57,
                {
                    "categories": [
                        95,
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
                        70
                    ]
                }
            ],
            "applicationMetrics": [
                40,
                {
                    "filter": [
                        63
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
                60,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "pageInfo": [
                72
            ],
            "periods": [
                73,
                {
                    "filter": [
                        75
                    ]
                }
            ],
            "programs": [
                82,
                {
                    "filter": [
                        83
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
                95
            ],
            "userIndexes": [
                57,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "__typename": [
                95
            ]
        },
        "RequirementBlame": {
            "fields": [
                95
            ],
            "message": [
                95
            ],
            "promptKey": [
                95
            ],
            "status": [
                92
            ],
            "__typename": [
                95
            ]
        },
        "RequirementPrompt": {
            "actions": [
                90
            ],
            "answered": [
                48
            ],
            "configurationData": [
                61
            ],
            "data": [
                61,
                {
                    "schemaVersion": [
                        95
                    ]
                }
            ],
            "description": [
                95
            ],
            "fetchedData": [
                61,
                {
                    "schemaVersion": [
                        95
                    ]
                }
            ],
            "gatheredConfigData": [
                61
            ],
            "hasSavedData": [
                48
            ],
            "id": [
                56
            ],
            "invalidated": [
                48
            ],
            "invalidatedReason": [
                95
            ],
            "key": [
                95
            ],
            "moot": [
                48
            ],
            "navTitle": [
                95
            ],
            "noDisplay": [
                48
            ],
            "optOut": [
                48
            ],
            "preloadData": [
                61,
                {
                    "schemaVersion": [
                        95
                    ]
                }
            ],
            "prestageData": [
                61,
                {
                    "schemaVersion": [
                        95
                    ]
                }
            ],
            "requirement": [
                44
            ],
            "title": [
                95
            ],
            "visibility": [
                86
            ],
            "__typename": [
                95
            ]
        },
        "RequirementPromptActions": {
            "update": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "RequirementPromptFilter": {
            "answered": [
                48
            ],
            "appRequestIds": [
                56
            ],
            "applicationIds": [
                56
            ],
            "ids": [
                56
            ],
            "promptKeys": [
                95
            ],
            "reachable": [
                48
            ],
            "requirementIds": [
                56
            ],
            "__typename": [
                95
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
                95
            ]
        },
        "String": {},
        "ValidatedAnnouncementResponse": {
            "announcement": [
                22
            ],
            "messages": [
                66
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "ValidatedAppRequestResponse": {
            "appRequest": [
                25
            ],
            "messages": [
                66
            ],
            "statusReasons": [
                85
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "ValidatedConfigurationResponse": {
            "configuration": [
                51
            ],
            "messages": [
                66
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "ValidatedNoteResponse": {
            "messages": [
                66
            ],
            "note": [
                68
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "ValidatedPeriodResponse": {
            "messages": [
                66
            ],
            "period": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        },
        "ValidatedResponse": {
            "messages": [
                66
            ],
            "success": [
                48
            ],
            "__typename": [
                95
            ]
        }
    }
}