export default {
    "scalars": [
        33,
        36,
        37,
        43,
        45,
        46,
        48,
        59,
        60,
        61,
        62,
        65,
        66,
        67,
        73,
        92,
        98,
        99,
        101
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
                101
            ]
        },
        "AccessControl": {
            "description": [
                101
            ],
            "name": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessControlGroup": {
            "controls": [
                1
            ],
            "description": [
                101
            ],
            "name": [
                101
            ],
            "tags": [
                15
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessGrantTag": {
            "category": [
                101
            ],
            "categoryLabel": [
                101
            ],
            "description": [
                101
            ],
            "label": [
                101
            ],
            "tag": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessRole": {
            "actions": [
                100
            ],
            "description": [
                101
            ],
            "grants": [
                6
            ],
            "groups": [
                10
            ],
            "id": [
                62
            ],
            "name": [
                101
            ],
            "scope": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessRoleFilter": {
            "groups": [
                101
            ],
            "ids": [
                62
            ],
            "names": [
                101
            ],
            "scopes": [
                101
            ],
            "__typename": [
                101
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
                101
            ],
            "id": [
                62
            ],
            "tags": [
                3
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "AccessRoleGrantCreate": {
            "allow": [
                48
            ],
            "controlGroup": [
                101
            ],
            "controls": [
                101
            ],
            "tags": [
                16
            ],
            "__typename": [
                101
            ]
        },
        "AccessRoleGrantUpdate": {
            "allow": [
                48
            ],
            "controlGroup": [
                101
            ],
            "controls": [
                101
            ],
            "tags": [
                16
            ],
            "__typename": [
                101
            ]
        },
        "AccessRoleGroup": {
            "dateAdded": [
                60
            ],
            "dateCreated": [
                60
            ],
            "groupName": [
                101
            ],
            "managers": [
                11
            ],
            "roleId": [
                62
            ],
            "__typename": [
                101
            ]
        },
        "AccessRoleGroupManager": {
            "email": [
                101
            ],
            "fullname": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessRoleInput": {
            "description": [
                101
            ],
            "groups": [
                101
            ],
            "name": [
                101
            ],
            "scope": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessRoleValidatedResponse": {
            "accessRole": [
                4
            ],
            "messages": [
                72
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "AccessTag": {
            "description": [
                101
            ],
            "label": [
                101
            ],
            "value": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessTagCategory": {
            "category": [
                101
            ],
            "description": [
                101
            ],
            "label": [
                101
            ],
            "listable": [
                48
            ],
            "tags": [
                14
            ],
            "__typename": [
                101
            ]
        },
        "AccessTagInput": {
            "category": [
                101
            ],
            "tag": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessUser": {
            "email": [
                101
            ],
            "fullname": [
                101
            ],
            "groups": [
                101
            ],
            "login": [
                62
            ],
            "otherIdentifiers": [
                20
            ],
            "otherInfo": [
                67
            ],
            "roles": [
                4
            ],
            "stillValid": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "AccessUserCategoryInput": {
            "category": [
                62
            ],
            "tags": [
                62
            ],
            "__typename": [
                101
            ]
        },
        "AccessUserFilter": {
            "logins": [
                62
            ],
            "otherCategoriesByLabel": [
                18
            ],
            "otherIdentifiers": [
                101
            ],
            "otherIdentifiersByLabel": [
                21
            ],
            "roles": [
                101
            ],
            "search": [
                101
            ],
            "self": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "AccessUserIdentifier": {
            "id": [
                62
            ],
            "label": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AccessUserIdentifierInput": {
            "id": [
                62
            ],
            "label": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "Announcement": {
            "body": [
                101
            ],
            "enabled": [
                48
            ],
            "end": [
                60
            ],
            "id": [
                62
            ],
            "isActive": [
                48
            ],
            "link": [
                101
            ],
            "linkText": [
                101
            ],
            "start": [
                60
            ],
            "subject": [
                101
            ],
            "type": [
                101
            ],
            "__typename": [
                101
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
                62
            ],
            "__typename": [
                101
            ]
        },
        "AnnouncementUpdate": {
            "body": [
                101
            ],
            "enabled": [
                48
            ],
            "end": [
                60
            ],
            "link": [
                101
            ],
            "linkText": [
                101
            ],
            "start": [
                60
            ],
            "subject": [
                101
            ],
            "type": [
                101
            ],
            "__typename": [
                101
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
                        101,
                        "[String!]"
                    ]
                }
            ],
            "awaitingCorrection": [
                48
            ],
            "closedAt": [
                60
            ],
            "correctionsLastApplicantSaveAt": [
                60
            ],
            "correctionsOutstanding": [
                58
            ],
            "correctionsRequestedAt": [
                60
            ],
            "createdAt": [
                60
            ],
            "data": [
                67,
                {
                    "schemaVersion": [
                        101
                    ]
                }
            ],
            "dataVersion": [
                66
            ],
            "id": [
                62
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
                74,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "otherNotes": [
                74,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "period": [
                79
            ],
            "phase": [
                36
            ],
            "prompt": [
                95,
                {
                    "promptId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "status": [
                37
            ],
            "statusReason": [
                101
            ],
            "submittedAt": [
                60
            ],
            "updatedAt": [
                60
            ],
            "__typename": [
                101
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
            "requestCorrections": [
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
            "viewCorrectionsUI": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "AppRequestActivity": {
            "action": [
                101
            ],
            "appRequest": [
                25
            ],
            "createdAt": [
                60
            ],
            "data": [
                67
            ],
            "description": [
                101
            ],
            "id": [
                62
            ],
            "impersonatedBy": [
                17
            ],
            "user": [
                17
            ],
            "__typename": [
                101
            ]
        },
        "AppRequestActivityFilters": {
            "actions": [
                101
            ],
            "appRequestIds": [
                62
            ],
            "happenedAfter": [
                60
            ],
            "happenedBefore": [
                60
            ],
            "impersonated": [
                48
            ],
            "impersonatedBy": [
                62
            ],
            "impersonatedUsers": [
                62
            ],
            "search": [
                101
            ],
            "users": [
                62
            ],
            "__typename": [
                101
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
            "requestCorrections": [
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
                101
            ]
        },
        "AppRequestApplicantCounts": {
            "firstTime": [
                66
            ],
            "returning": [
                66
            ],
            "__typename": [
                101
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
                60
            ],
            "closedBefore": [
                60
            ],
            "complete": [
                48
            ],
            "correctionsRequested": [
                48
            ],
            "createdAfter": [
                60
            ],
            "createdBefore": [
                60
            ],
            "ids": [
                62
            ],
            "indexes": [
                34
            ],
            "logins": [
                62
            ],
            "own": [
                48
            ],
            "periodIds": [
                62
            ],
            "programKeys": [
                62
            ],
            "rescindedStatus": [
                45
            ],
            "reviewStarted": [
                48
            ],
            "search": [
                101
            ],
            "status": [
                37
            ],
            "submittedAfter": [
                60
            ],
            "submittedBefore": [
                60
            ],
            "updatedAfter": [
                60
            ],
            "updatedBefore": [
                60
            ],
            "__typename": [
                101
            ]
        },
        "AppRequestIndexCategory": {
            "appRequestListPriority": [
                61
            ],
            "applicantDashboardPriority": [
                61
            ],
            "category": [
                101
            ],
            "categoryLabel": [
                101
            ],
            "listFiltersPriority": [
                61
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                61
            ],
            "values": [
                64
            ],
            "__typename": [
                101
            ]
        },
        "AppRequestIndexDestination": {},
        "AppRequestIndexFilter": {
            "category": [
                101
            ],
            "tags": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "AppRequestNoteFilters": {
            "appRequestIds": [
                62
            ],
            "applicants": [
                101
            ],
            "ids": [
                62
            ],
            "__typename": [
                101
            ]
        },
        "AppRequestPhase": {},
        "AppRequestStatus": {},
        "Application": {
            "actions": [
                39
            ],
            "applicantDescription": [
                101
            ],
            "awaitingCorrection": [
                48
            ],
            "completesAfterNonBlocking": [
                48
            ],
            "eligibilityDescription": [
                101
            ],
            "hiddenIneligiblePreSubmit": [
                48
            ],
            "id": [
                62
            ],
            "ineligiblePhase": [
                65
            ],
            "navTitle": [
                101
            ],
            "nextWorkflowStage": [
                87
            ],
            "phase": [
                43
            ],
            "previousWorkflowStage": [
                87
            ],
            "programKey": [
                101
            ],
            "requirements": [
                44
            ],
            "rescindedReason": [
                101
            ],
            "rescindedStatus": [
                45
            ],
            "restoredReason": [
                101
            ],
            "shortTitle": [
                101
            ],
            "status": [
                46
            ],
            "statusReason": [
                101
            ],
            "title": [
                101
            ],
            "workflowStage": [
                87
            ],
            "workflowStages": [
                87
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "ApplicationMetric": {
            "approved": [
                61
            ],
            "closed": [
                61
            ],
            "denied": [
                61
            ],
            "entries": [
                41
            ],
            "rescinded": [
                61
            ],
            "started": [
                61
            ],
            "submitted": [
                61
            ],
            "toDecision": [
                42
            ],
            "toSubmit": [
                42
            ],
            "__typename": [
                101
            ]
        },
        "ApplicationMetricEntry": {
            "appRequestId": [
                62
            ],
            "applicantFullname": [
                101
            ],
            "applicantId": [
                62
            ],
            "applicantLogin": [
                101
            ],
            "applicationId": [
                62
            ],
            "closedAt": [
                60
            ],
            "createdAt": [
                60
            ],
            "ineligiblePhase": [
                101
            ],
            "periodCode": [
                101
            ],
            "periodId": [
                62
            ],
            "periodName": [
                101
            ],
            "phase": [
                101
            ],
            "programKey": [
                101
            ],
            "status": [
                101
            ],
            "submittedAt": [
                60
            ],
            "updatedAt": [
                60
            ],
            "__typename": [
                101
            ]
        },
        "ApplicationMetricTiming": {
            "avg": [
                61
            ],
            "max": [
                61
            ],
            "min": [
                61
            ],
            "__typename": [
                101
            ]
        },
        "ApplicationPhase": {},
        "ApplicationRequirement": {
            "application": [
                38
            ],
            "blame": [
                101
            ],
            "blameFields": [
                94
            ],
            "configurationData": [
                67
            ],
            "description": [
                101
            ],
            "id": [
                62
            ],
            "key": [
                101
            ],
            "navTitle": [
                101
            ],
            "prompts": [
                95,
                {
                    "filter": [
                        97
                    ]
                }
            ],
            "smartTitle": [
                101
            ],
            "status": [
                98
            ],
            "statusReason": [
                101
            ],
            "title": [
                101
            ],
            "type": [
                99
            ],
            "workflowStage": [
                87
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "Boolean": {},
        "Category": {
            "category": [
                101
            ],
            "label": [
                101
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
                101
            ]
        },
        "CategoryTag": {
            "label": [
                101
            ],
            "tag": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "Configuration": {
            "actions": [
                52
            ],
            "data": [
                67
            ],
            "fetchedData": [
                67
            ],
            "key": [
                101
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "ConfigurationFilters": {
            "ids": [
                62
            ],
            "keys": [
                101
            ],
            "periodCodes": [
                101
            ],
            "periodIds": [
                62
            ],
            "__typename": [
                101
            ]
        },
        "CorrectionCaused": {
            "holdsApplication": [
                48
            ],
            "otherProgramsHeld": [
                101
            ],
            "promptKey": [
                101
            ],
            "reason": [
                101
            ],
            "requiresReturn": [
                48
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "CorrectionImpact": {
            "confirmPrompts": [
                57
            ],
            "disqualifiedPrograms": [
                56
            ],
            "needsReturnPrompts": [
                57
            ],
            "newPrompts": [
                57
            ],
            "__typename": [
                101
            ]
        },
        "CorrectionImpactProgram": {
            "programKey": [
                101
            ],
            "reason": [
                101
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "CorrectionImpactPrompt": {
            "promptKey": [
                101
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "CorrectionOutstanding": {
            "programsHeld": [
                101
            ],
            "promptKey": [
                101
            ],
            "reason": [
                101
            ],
            "state": [
                59
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "CorrectionState": {},
        "DateTime": {},
        "Float": {},
        "ID": {},
        "IndexCategory": {
            "appRequestListPriority": [
                61
            ],
            "applicantDashboardPriority": [
                61
            ],
            "category": [
                101
            ],
            "categoryLabel": [
                101
            ],
            "listFiltersPriority": [
                61
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                61
            ],
            "values": [
                64,
                {
                    "inUse": [
                        48
                    ],
                    "search": [
                        101
                    ]
                }
            ],
            "__typename": [
                101
            ]
        },
        "IndexValue": {
            "label": [
                101
            ],
            "value": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "IneligiblePhases": {},
        "Int": {},
        "JsonData": {},
        "MetricAccessUserFilters": {
            "fullnames": [
                101
            ],
            "ids": [
                62
            ],
            "logins": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "MetricApplicationFilters": {
            "applicants": [
                68
            ],
            "applicationIds": [
                62
            ],
            "closedAfterDateTime": [
                60
            ],
            "closedBeforeDateTime": [
                60
            ],
            "periods": [
                70
            ],
            "startedAfterDateTime": [
                60
            ],
            "startedBeforeDateTime": [
                60
            ],
            "submittedAfterDateTime": [
                60
            ],
            "submittedBeforeDateTime": [
                60
            ],
            "__typename": [
                101
            ]
        },
        "MetricPeriodFilters": {
            "codes": [
                101
            ],
            "ids": [
                62
            ],
            "names": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "Mutation": {
            "acceptOffer": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "addNote": [
                105,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ],
                    "content": [
                        101,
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
                103,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "cancelAppRequest": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ],
                    "dataVersion": [
                        66
                    ]
                }
            ],
            "closeAppRequest": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "completeApplication": [
                103,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "completeRequest": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "completeReview": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "createAnnouncement": [
                102,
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
                103,
                {
                    "login": [
                        101,
                        "String!"
                    ],
                    "periodId": [
                        62,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createPeriod": [
                106,
                {
                    "copyPeriodId": [
                        101
                    ],
                    "period": [
                        86,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "deleteAnnouncement": [
                107,
                {
                    "announcementId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "deleteNote": [
                48,
                {
                    "noteId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "deletePeriod": [
                107,
                {
                    "periodId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "markPeriodReviewed": [
                106,
                {
                    "periodId": [
                        62,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "reopenAppRequest": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "reopenApplication": [
                103,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "requestCorrections": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "rescind": [
                103,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ],
                    "reason": [
                        101,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "restore": [
                103,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ],
                    "reason": [
                        101,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "returnToApplicant": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "returnToNonBlocking": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "returnToOffer": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "returnToReview": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "reverseWorkflow": [
                103,
                {
                    "applicationId": [
                        62,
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
                        62,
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
                        62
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
                107,
                {
                    "roleId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "roleDeleteGrant": [
                13,
                {
                    "grantId": [
                        62,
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
                        62,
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
                        62,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "submitAppRequest": [
                103,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "togglePersistence": [
                105,
                {
                    "noteId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "updateAnnouncement": [
                102,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "announcementId": [
                        62,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateConfiguration": [
                104,
                {
                    "data": [
                        67,
                        "JsonData!"
                    ],
                    "key": [
                        101,
                        "String!"
                    ],
                    "periodId": [
                        62,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateNote": [
                105,
                {
                    "content": [
                        101,
                        "String!"
                    ],
                    "noteId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "updatePeriod": [
                106,
                {
                    "periodId": [
                        62,
                        "ID!"
                    ],
                    "update": [
                        86,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updatePeriodRequirement": [
                107,
                {
                    "disabled": [
                        48,
                        "Boolean!"
                    ],
                    "periodId": [
                        101,
                        "String!"
                    ],
                    "requirementKey": [
                        101,
                        "String!"
                    ]
                }
            ],
            "updatePrompt": [
                103,
                {
                    "data": [
                        67,
                        "JsonData!"
                    ],
                    "dataVersion": [
                        66
                    ],
                    "overrideInvalidated": [
                        48
                    ],
                    "promptId": [
                        62,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "__typename": [
                101
            ]
        },
        "MutationMessage": {
            "arg": [
                101
            ],
            "message": [
                101
            ],
            "type": [
                73
            ],
            "__typename": [
                101
            ]
        },
        "MutationMessageType": {},
        "Note": {
            "actions": [
                75
            ],
            "appRequest": [
                25
            ],
            "author": [
                17
            ],
            "content": [
                101
            ],
            "createdAt": [
                60
            ],
            "id": [
                62
            ],
            "persistent": [
                48
            ],
            "updatedAt": [
                60
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "Pagination": {
            "page": [
                66
            ],
            "perPage": [
                66
            ],
            "__typename": [
                101
            ]
        },
        "PaginationInfoWithTotalItems": {
            "categories": [
                49
            ],
            "currentPage": [
                61
            ],
            "hasNextPage": [
                48
            ],
            "perPage": [
                61
            ],
            "totalItems": [
                61
            ],
            "__typename": [
                101
            ]
        },
        "PaginationResponse": {
            "accessUsers": [
                77
            ],
            "appRequests": [
                77
            ],
            "appRequestsActivity": [
                77
            ],
            "__typename": [
                101
            ]
        },
        "Period": {
            "actions": [
                80
            ],
            "archiveDate": [
                60
            ],
            "closeDate": [
                60
            ],
            "code": [
                101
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
                62
            ],
            "name": [
                101
            ],
            "openDate": [
                60
            ],
            "programs": [
                82
            ],
            "prompts": [
                85
            ],
            "requirements": [
                84
            ],
            "reviewed": [
                48
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "PeriodFilters": {
            "archiveAfter": [
                60
            ],
            "archiveBefore": [
                60
            ],
            "closesAfter": [
                60
            ],
            "closesBefore": [
                60
            ],
            "codes": [
                101
            ],
            "ids": [
                62
            ],
            "names": [
                101
            ],
            "openNow": [
                48
            ],
            "opensAfter": [
                60
            ],
            "opensBefore": [
                60
            ],
            "__typename": [
                101
            ]
        },
        "PeriodProgram": {
            "actions": [
                83
            ],
            "applicantDescription": [
                101
            ],
            "configuration": [
                51
            ],
            "eligibilityDescription": [
                101
            ],
            "enabled": [
                48
            ],
            "key": [
                62
            ],
            "navTitle": [
                101
            ],
            "period": [
                79
            ],
            "requirements": [
                84
            ],
            "shortTitle": [
                101
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "PeriodProgramActions": {
            "configure": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "PeriodProgramRequirement": {
            "configuration": [
                51
            ],
            "description": [
                101
            ],
            "enabled": [
                48
            ],
            "key": [
                101
            ],
            "navTitle": [
                101
            ],
            "prompts": [
                85
            ],
            "title": [
                101
            ],
            "type": [
                99
            ],
            "__typename": [
                101
            ]
        },
        "PeriodPrompt": {
            "configuration": [
                51
            ],
            "description": [
                101
            ],
            "key": [
                101
            ],
            "navTitle": [
                101
            ],
            "periodId": [
                101
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "PeriodUpdate": {
            "archiveDate": [
                60
            ],
            "closeDate": [
                60
            ],
            "code": [
                101
            ],
            "name": [
                101
            ],
            "openDate": [
                60
            ],
            "__typename": [
                101
            ]
        },
        "PeriodWorkflowStage": {
            "blocking": [
                48
            ],
            "key": [
                101
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "Program": {
            "applicantDescription": [
                101
            ],
            "eligibilityDescription": [
                101
            ],
            "key": [
                62
            ],
            "navTitle": [
                101
            ],
            "shortTitle": [
                101
            ],
            "title": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "ProgramFilters": {
            "keys": [
                101
            ],
            "__typename": [
                101
            ]
        },
        "PromptFieldReason": {
            "fields": [
                101
            ],
            "message": [
                101
            ],
            "status": [
                98
            ],
            "__typename": [
                101
            ]
        },
        "PromptStatusReason": {
            "blamed": [
                48
            ],
            "fieldReasons": [
                90
            ],
            "programName": [
                101
            ],
            "status": [
                98
            ],
            "statusReason": [
                101
            ],
            "__typename": [
                101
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
                        76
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
                        101,
                        "String!"
                    ],
                    "paged": [
                        76
                    ]
                }
            ],
            "appRequestActivityActions": [
                101,
                {
                    "id": [
                        101,
                        "String!"
                    ]
                }
            ],
            "appRequestActivityUsers": [
                17,
                {
                    "id": [
                        101,
                        "String!"
                    ]
                }
            ],
            "appRequestIndexes": [
                63,
                {
                    "categories": [
                        101,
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
                        76
                    ]
                }
            ],
            "applicationMetrics": [
                40,
                {
                    "filter": [
                        69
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
                66,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "pageInfo": [
                78
            ],
            "periods": [
                79,
                {
                    "filter": [
                        81
                    ]
                }
            ],
            "programs": [
                88,
                {
                    "filter": [
                        89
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
                101
            ],
            "userIndexes": [
                63,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "__typename": [
                101
            ]
        },
        "RequirementBlame": {
            "fields": [
                101
            ],
            "message": [
                101
            ],
            "promptKey": [
                101
            ],
            "status": [
                98
            ],
            "__typename": [
                101
            ]
        },
        "RequirementPrompt": {
            "actions": [
                96
            ],
            "answered": [
                48
            ],
            "awaitingCorrection": [
                48
            ],
            "configurationData": [
                67
            ],
            "correctionsCaused": [
                54
            ],
            "data": [
                67,
                {
                    "schemaVersion": [
                        101
                    ]
                }
            ],
            "description": [
                101
            ],
            "fetchedData": [
                67,
                {
                    "schemaVersion": [
                        101
                    ]
                }
            ],
            "gatheredConfigData": [
                67
            ],
            "hasSavedData": [
                48
            ],
            "id": [
                62
            ],
            "invalidated": [
                48
            ],
            "invalidatedByPromptKey": [
                101
            ],
            "invalidatedReason": [
                101
            ],
            "key": [
                101
            ],
            "moot": [
                48
            ],
            "navTitle": [
                101
            ],
            "noDisplay": [
                48
            ],
            "optOut": [
                48
            ],
            "preloadData": [
                67,
                {
                    "schemaVersion": [
                        101
                    ]
                }
            ],
            "prestageData": [
                67,
                {
                    "schemaVersion": [
                        101
                    ]
                }
            ],
            "requirement": [
                44
            ],
            "title": [
                101
            ],
            "visibility": [
                92
            ],
            "__typename": [
                101
            ]
        },
        "RequirementPromptActions": {
            "confirmOnly": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "RequirementPromptFilter": {
            "answered": [
                48
            ],
            "appRequestIds": [
                62
            ],
            "applicationIds": [
                62
            ],
            "ids": [
                62
            ],
            "promptKeys": [
                101
            ],
            "reachable": [
                48
            ],
            "requirementIds": [
                62
            ],
            "__typename": [
                101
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
                101
            ]
        },
        "String": {},
        "ValidatedAnnouncementResponse": {
            "announcement": [
                22
            ],
            "messages": [
                72
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "ValidatedAppRequestResponse": {
            "appRequest": [
                25
            ],
            "correctionImpact": [
                55
            ],
            "messages": [
                72
            ],
            "statusReasons": [
                91
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "ValidatedConfigurationResponse": {
            "configuration": [
                51
            ],
            "messages": [
                72
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "ValidatedNoteResponse": {
            "messages": [
                72
            ],
            "note": [
                74
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "ValidatedPeriodResponse": {
            "messages": [
                72
            ],
            "period": [
                79
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        },
        "ValidatedResponse": {
            "messages": [
                72
            ],
            "success": [
                48
            ],
            "__typename": [
                101
            ]
        }
    }
}