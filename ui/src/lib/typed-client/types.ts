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
        63,
        66,
        67,
        68,
        74,
        93,
        95,
        100,
        101,
        104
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
                104
            ]
        },
        "AccessControl": {
            "description": [
                104
            ],
            "name": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessControlGroup": {
            "controls": [
                1
            ],
            "description": [
                104
            ],
            "name": [
                104
            ],
            "tags": [
                15
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessGrantTag": {
            "category": [
                104
            ],
            "categoryLabel": [
                104
            ],
            "description": [
                104
            ],
            "label": [
                104
            ],
            "tag": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessRole": {
            "actions": [
                103
            ],
            "description": [
                104
            ],
            "grants": [
                6
            ],
            "groups": [
                10
            ],
            "id": [
                63
            ],
            "name": [
                104
            ],
            "scope": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessRoleFilter": {
            "groups": [
                104
            ],
            "ids": [
                63
            ],
            "names": [
                104
            ],
            "scopes": [
                104
            ],
            "__typename": [
                104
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
                104
            ],
            "id": [
                63
            ],
            "tags": [
                3
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "AccessRoleGrantCreate": {
            "allow": [
                48
            ],
            "controlGroup": [
                104
            ],
            "controls": [
                104
            ],
            "tags": [
                16
            ],
            "__typename": [
                104
            ]
        },
        "AccessRoleGrantUpdate": {
            "allow": [
                48
            ],
            "controlGroup": [
                104
            ],
            "controls": [
                104
            ],
            "tags": [
                16
            ],
            "__typename": [
                104
            ]
        },
        "AccessRoleGroup": {
            "dateAdded": [
                61
            ],
            "dateCreated": [
                61
            ],
            "groupName": [
                104
            ],
            "managers": [
                11
            ],
            "roleId": [
                63
            ],
            "__typename": [
                104
            ]
        },
        "AccessRoleGroupManager": {
            "email": [
                104
            ],
            "fullname": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessRoleInput": {
            "description": [
                104
            ],
            "groups": [
                104
            ],
            "name": [
                104
            ],
            "scope": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessRoleValidatedResponse": {
            "accessRole": [
                4
            ],
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "AccessTag": {
            "description": [
                104
            ],
            "label": [
                104
            ],
            "value": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessTagCategory": {
            "category": [
                104
            ],
            "description": [
                104
            ],
            "label": [
                104
            ],
            "listable": [
                48
            ],
            "tags": [
                14
            ],
            "__typename": [
                104
            ]
        },
        "AccessTagInput": {
            "category": [
                104
            ],
            "tag": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessUser": {
            "email": [
                104
            ],
            "fullname": [
                104
            ],
            "groups": [
                104
            ],
            "login": [
                63
            ],
            "otherIdentifiers": [
                20
            ],
            "otherInfo": [
                68
            ],
            "roles": [
                4
            ],
            "stillValid": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "AccessUserCategoryInput": {
            "category": [
                63
            ],
            "tags": [
                63
            ],
            "__typename": [
                104
            ]
        },
        "AccessUserFilter": {
            "logins": [
                63
            ],
            "otherCategoriesByLabel": [
                18
            ],
            "otherIdentifiers": [
                104
            ],
            "otherIdentifiersByLabel": [
                21
            ],
            "roles": [
                104
            ],
            "search": [
                104
            ],
            "self": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "AccessUserIdentifier": {
            "id": [
                63
            ],
            "label": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AccessUserIdentifierInput": {
            "id": [
                63
            ],
            "label": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "Announcement": {
            "body": [
                104
            ],
            "enabled": [
                48
            ],
            "end": [
                61
            ],
            "id": [
                63
            ],
            "isActive": [
                48
            ],
            "link": [
                104
            ],
            "linkText": [
                104
            ],
            "start": [
                61
            ],
            "subject": [
                104
            ],
            "type": [
                104
            ],
            "__typename": [
                104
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
                63
            ],
            "__typename": [
                104
            ]
        },
        "AnnouncementUpdate": {
            "body": [
                104
            ],
            "enabled": [
                48
            ],
            "end": [
                61
            ],
            "link": [
                104
            ],
            "linkText": [
                104
            ],
            "start": [
                61
            ],
            "subject": [
                104
            ],
            "type": [
                104
            ],
            "__typename": [
                104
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
                        104,
                        "[String!]"
                    ],
                    "statuses": [
                        47,
                        "[ApplicationStatusFilter!]"
                    ]
                }
            ],
            "awaitingCorrection": [
                48
            ],
            "closedAt": [
                61
            ],
            "correctionsLastApplicantSaveAt": [
                61
            ],
            "correctionsOutstanding": [
                58
            ],
            "correctionsRequestedAt": [
                61
            ],
            "createdAt": [
                61
            ],
            "data": [
                68,
                {
                    "schemaVersion": [
                        104
                    ]
                }
            ],
            "dataVersion": [
                67
            ],
            "id": [
                63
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
                75,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "otherNotes": [
                75,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "period": [
                80
            ],
            "phase": [
                36
            ],
            "prompt": [
                97,
                {
                    "promptId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "reclaimOutcome": [
                95
            ],
            "returnedToApplicantAt": [
                61
            ],
            "status": [
                37
            ],
            "statusReason": [
                104
            ],
            "submittedAt": [
                61
            ],
            "updatedAt": [
                61
            ],
            "__typename": [
                104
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
            "reclaimFromApplicant": [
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
            "setCorrectionRequirement": [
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
                104
            ]
        },
        "AppRequestActivity": {
            "action": [
                104
            ],
            "appRequest": [
                25
            ],
            "createdAt": [
                61
            ],
            "data": [
                68
            ],
            "description": [
                104
            ],
            "id": [
                63
            ],
            "impersonatedBy": [
                17
            ],
            "user": [
                17
            ],
            "__typename": [
                104
            ]
        },
        "AppRequestActivityFilters": {
            "actions": [
                104
            ],
            "appRequestIds": [
                63
            ],
            "happenedAfter": [
                61
            ],
            "happenedBefore": [
                61
            ],
            "impersonated": [
                48
            ],
            "impersonatedBy": [
                63
            ],
            "impersonatedUsers": [
                63
            ],
            "search": [
                104
            ],
            "users": [
                63
            ],
            "__typename": [
                104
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
            "reclaimFromApplicant": [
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
                104
            ]
        },
        "AppRequestApplicantCounts": {
            "firstTime": [
                67
            ],
            "returning": [
                67
            ],
            "__typename": [
                104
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
                61
            ],
            "closedBefore": [
                61
            ],
            "complete": [
                48
            ],
            "correctionsRequested": [
                48
            ],
            "createdAfter": [
                61
            ],
            "createdBefore": [
                61
            ],
            "ids": [
                63
            ],
            "indexes": [
                34
            ],
            "logins": [
                63
            ],
            "own": [
                48
            ],
            "periodIds": [
                63
            ],
            "programKeys": [
                63
            ],
            "rescindedStatus": [
                45
            ],
            "returnedToApplicant": [
                48
            ],
            "reviewStarted": [
                48
            ],
            "search": [
                104
            ],
            "status": [
                37
            ],
            "submittedAfter": [
                61
            ],
            "submittedBefore": [
                61
            ],
            "updatedAfter": [
                61
            ],
            "updatedBefore": [
                61
            ],
            "__typename": [
                104
            ]
        },
        "AppRequestIndexCategory": {
            "appRequestListPriority": [
                62
            ],
            "applicantDashboardPriority": [
                62
            ],
            "category": [
                104
            ],
            "categoryLabel": [
                104
            ],
            "listFiltersPriority": [
                62
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                62
            ],
            "values": [
                65
            ],
            "__typename": [
                104
            ]
        },
        "AppRequestIndexDestination": {},
        "AppRequestIndexFilter": {
            "category": [
                104
            ],
            "tags": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "AppRequestNoteFilters": {
            "appRequestIds": [
                63
            ],
            "applicants": [
                104
            ],
            "ids": [
                63
            ],
            "__typename": [
                104
            ]
        },
        "AppRequestPhase": {},
        "AppRequestStatus": {},
        "Application": {
            "actions": [
                39
            ],
            "applicantDescription": [
                104
            ],
            "awaitingCorrection": [
                48
            ],
            "completesAfterNonBlocking": [
                48
            ],
            "eligibilityDescription": [
                104
            ],
            "hiddenIneligiblePreSubmit": [
                48
            ],
            "id": [
                63
            ],
            "ineligiblePhase": [
                66
            ],
            "navTitle": [
                104
            ],
            "nextWorkflowStage": [
                88
            ],
            "phase": [
                43
            ],
            "previousWorkflowStage": [
                88
            ],
            "programKey": [
                104
            ],
            "requirements": [
                44
            ],
            "rescindedReason": [
                104
            ],
            "rescindedStatus": [
                45
            ],
            "restoredReason": [
                104
            ],
            "reverseBlockedBy": [
                102
            ],
            "reverseHiddenBlockers": [
                48
            ],
            "reversePending": [
                48
            ],
            "shortTitle": [
                104
            ],
            "status": [
                46
            ],
            "statusReason": [
                104
            ],
            "title": [
                104
            ],
            "workflowStage": [
                88
            ],
            "workflowStages": [
                88
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "ApplicationMetric": {
            "approved": [
                62
            ],
            "closed": [
                62
            ],
            "denied": [
                62
            ],
            "entries": [
                41
            ],
            "rescinded": [
                62
            ],
            "started": [
                62
            ],
            "submitted": [
                62
            ],
            "toDecision": [
                42
            ],
            "toSubmit": [
                42
            ],
            "__typename": [
                104
            ]
        },
        "ApplicationMetricEntry": {
            "appRequestId": [
                63
            ],
            "applicantFullname": [
                104
            ],
            "applicantId": [
                63
            ],
            "applicantLogin": [
                104
            ],
            "applicationId": [
                63
            ],
            "closedAt": [
                61
            ],
            "createdAt": [
                61
            ],
            "ineligiblePhase": [
                104
            ],
            "periodCode": [
                104
            ],
            "periodId": [
                63
            ],
            "periodName": [
                104
            ],
            "phase": [
                104
            ],
            "programKey": [
                104
            ],
            "status": [
                104
            ],
            "submittedAt": [
                61
            ],
            "updatedAt": [
                61
            ],
            "__typename": [
                104
            ]
        },
        "ApplicationMetricTiming": {
            "avg": [
                62
            ],
            "max": [
                62
            ],
            "min": [
                62
            ],
            "__typename": [
                104
            ]
        },
        "ApplicationPhase": {},
        "ApplicationRequirement": {
            "application": [
                38
            ],
            "blame": [
                104
            ],
            "blameFields": [
                96
            ],
            "configurationData": [
                68
            ],
            "description": [
                104
            ],
            "id": [
                63
            ],
            "key": [
                104
            ],
            "navTitle": [
                104
            ],
            "prompts": [
                97,
                {
                    "filter": [
                        99
                    ]
                }
            ],
            "smartTitle": [
                104
            ],
            "status": [
                100
            ],
            "statusReason": [
                104
            ],
            "title": [
                104
            ],
            "type": [
                101
            ],
            "workflowStage": [
                88
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "Boolean": {},
        "Category": {
            "category": [
                104
            ],
            "label": [
                104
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
                104
            ]
        },
        "CategoryTag": {
            "label": [
                104
            ],
            "tag": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "Configuration": {
            "actions": [
                52
            ],
            "data": [
                68
            ],
            "fetchedData": [
                68
            ],
            "key": [
                104
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "ConfigurationFilters": {
            "ids": [
                63
            ],
            "keys": [
                104
            ],
            "periodCodes": [
                104
            ],
            "periodIds": [
                63
            ],
            "__typename": [
                104
            ]
        },
        "CorrectionCaused": {
            "applicantNotifiedAt": [
                61
            ],
            "holdsApplication": [
                48
            ],
            "otherProgramsHeld": [
                104
            ],
            "promptKey": [
                104
            ],
            "reason": [
                104
            ],
            "requirement": [
                59
            ],
            "requiresReturn": [
                48
            ],
            "title": [
                104
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "CorrectionImpactProgram": {
            "programKey": [
                104
            ],
            "reason": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "CorrectionImpactPrompt": {
            "promptKey": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "CorrectionOutstanding": {
            "programsHeld": [
                104
            ],
            "promptKey": [
                104
            ],
            "reason": [
                104
            ],
            "state": [
                60
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "CorrectionRequirement": {},
        "CorrectionState": {},
        "DateTime": {},
        "Float": {},
        "ID": {},
        "IndexCategory": {
            "appRequestListPriority": [
                62
            ],
            "applicantDashboardPriority": [
                62
            ],
            "category": [
                104
            ],
            "categoryLabel": [
                104
            ],
            "listFiltersPriority": [
                62
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                62
            ],
            "values": [
                65,
                {
                    "inUse": [
                        48
                    ],
                    "search": [
                        104
                    ]
                }
            ],
            "__typename": [
                104
            ]
        },
        "IndexValue": {
            "label": [
                104
            ],
            "value": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "IneligiblePhases": {},
        "Int": {},
        "JsonData": {},
        "MetricAccessUserFilters": {
            "fullnames": [
                104
            ],
            "ids": [
                63
            ],
            "logins": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "MetricApplicationFilters": {
            "applicants": [
                69
            ],
            "applicationIds": [
                63
            ],
            "closedAfterDateTime": [
                61
            ],
            "closedBeforeDateTime": [
                61
            ],
            "periods": [
                71
            ],
            "startedAfterDateTime": [
                61
            ],
            "startedBeforeDateTime": [
                61
            ],
            "submittedAfterDateTime": [
                61
            ],
            "submittedBeforeDateTime": [
                61
            ],
            "__typename": [
                104
            ]
        },
        "MetricPeriodFilters": {
            "codes": [
                104
            ],
            "ids": [
                63
            ],
            "names": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "Mutation": {
            "acceptOffer": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "addNote": [
                108,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "content": [
                        104,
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
                106,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "cancelAppRequest": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "dataVersion": [
                        67
                    ]
                }
            ],
            "closeAppRequest": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "completeApplication": [
                106,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "completeRequest": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "completeReview": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "createAnnouncement": [
                105,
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
                106,
                {
                    "login": [
                        104,
                        "String!"
                    ],
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createPeriod": [
                109,
                {
                    "copyPeriodId": [
                        104
                    ],
                    "period": [
                        87,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "deleteAnnouncement": [
                110,
                {
                    "announcementId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "deleteNote": [
                48,
                {
                    "noteId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "deletePeriod": [
                110,
                {
                    "periodId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "markPeriodReviewed": [
                109,
                {
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "reclaimFromApplicant": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "discardChanges": [
                        48
                    ]
                }
            ],
            "reopenAppRequest": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "reopenApplication": [
                106,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "requestCorrections": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "rescind": [
                106,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ],
                    "reason": [
                        104,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "restore": [
                106,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ],
                    "reason": [
                        104,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "returnToApplicant": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "returnToNonBlocking": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "returnToOffer": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "returnToReview": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "reverseWorkflow": [
                106,
                {
                    "applicationId": [
                        63,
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
                        63,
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
                        63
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
                110,
                {
                    "roleId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "roleDeleteGrant": [
                13,
                {
                    "grantId": [
                        63,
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
                        63,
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
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "setCorrectionRequirement": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "promptKey": [
                        104,
                        "String!"
                    ],
                    "requirement": [
                        59,
                        "CorrectionRequirement!"
                    ]
                }
            ],
            "setReversePending": [
                106,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ],
                    "pending": [
                        48,
                        "Boolean!"
                    ]
                }
            ],
            "submitAppRequest": [
                106,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "togglePersistence": [
                108,
                {
                    "noteId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "updateAnnouncement": [
                105,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "announcementId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateConfiguration": [
                107,
                {
                    "data": [
                        68,
                        "JsonData!"
                    ],
                    "key": [
                        104,
                        "String!"
                    ],
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateNote": [
                108,
                {
                    "content": [
                        104,
                        "String!"
                    ],
                    "noteId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "updatePeriod": [
                109,
                {
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "update": [
                        87,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updatePeriodRequirement": [
                110,
                {
                    "disabled": [
                        48,
                        "Boolean!"
                    ],
                    "periodId": [
                        104,
                        "String!"
                    ],
                    "requirementKey": [
                        104,
                        "String!"
                    ]
                }
            ],
            "updatePrompt": [
                106,
                {
                    "data": [
                        68,
                        "JsonData!"
                    ],
                    "dataVersion": [
                        67
                    ],
                    "overrideInvalidated": [
                        48
                    ],
                    "promptId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "__typename": [
                104
            ]
        },
        "MutationMessage": {
            "arg": [
                104
            ],
            "message": [
                104
            ],
            "type": [
                74
            ],
            "__typename": [
                104
            ]
        },
        "MutationMessageType": {},
        "Note": {
            "actions": [
                76
            ],
            "appRequest": [
                25
            ],
            "author": [
                17
            ],
            "content": [
                104
            ],
            "createdAt": [
                61
            ],
            "id": [
                63
            ],
            "persistent": [
                48
            ],
            "updatedAt": [
                61
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "Pagination": {
            "page": [
                67
            ],
            "perPage": [
                67
            ],
            "__typename": [
                104
            ]
        },
        "PaginationInfoWithTotalItems": {
            "categories": [
                49
            ],
            "currentPage": [
                62
            ],
            "hasNextPage": [
                48
            ],
            "perPage": [
                62
            ],
            "totalItems": [
                62
            ],
            "__typename": [
                104
            ]
        },
        "PaginationResponse": {
            "accessUsers": [
                78
            ],
            "appRequests": [
                78
            ],
            "appRequestsActivity": [
                78
            ],
            "__typename": [
                104
            ]
        },
        "Period": {
            "actions": [
                81
            ],
            "archiveDate": [
                61
            ],
            "closeDate": [
                61
            ],
            "code": [
                104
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
                63
            ],
            "name": [
                104
            ],
            "openDate": [
                61
            ],
            "programs": [
                83
            ],
            "prompts": [
                86
            ],
            "requirements": [
                85
            ],
            "reviewed": [
                48
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "PeriodFilters": {
            "archiveAfter": [
                61
            ],
            "archiveBefore": [
                61
            ],
            "closesAfter": [
                61
            ],
            "closesBefore": [
                61
            ],
            "codes": [
                104
            ],
            "ids": [
                63
            ],
            "names": [
                104
            ],
            "openNow": [
                48
            ],
            "opensAfter": [
                61
            ],
            "opensBefore": [
                61
            ],
            "__typename": [
                104
            ]
        },
        "PeriodProgram": {
            "actions": [
                84
            ],
            "applicantDescription": [
                104
            ],
            "configuration": [
                51
            ],
            "eligibilityDescription": [
                104
            ],
            "enabled": [
                48
            ],
            "key": [
                63
            ],
            "navTitle": [
                104
            ],
            "period": [
                80
            ],
            "requirements": [
                85
            ],
            "shortTitle": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "PeriodProgramActions": {
            "configure": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "PeriodProgramRequirement": {
            "configuration": [
                51
            ],
            "description": [
                104
            ],
            "enabled": [
                48
            ],
            "key": [
                104
            ],
            "navTitle": [
                104
            ],
            "prompts": [
                86
            ],
            "title": [
                104
            ],
            "type": [
                101
            ],
            "__typename": [
                104
            ]
        },
        "PeriodPrompt": {
            "configuration": [
                51
            ],
            "description": [
                104
            ],
            "key": [
                104
            ],
            "navTitle": [
                104
            ],
            "periodId": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "PeriodUpdate": {
            "archiveDate": [
                61
            ],
            "closeDate": [
                61
            ],
            "code": [
                104
            ],
            "name": [
                104
            ],
            "openDate": [
                61
            ],
            "__typename": [
                104
            ]
        },
        "PeriodWorkflowStage": {
            "blocking": [
                48
            ],
            "key": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "Program": {
            "applicantDescription": [
                104
            ],
            "eligibilityDescription": [
                104
            ],
            "key": [
                63
            ],
            "navTitle": [
                104
            ],
            "shortTitle": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "ProgramFilters": {
            "keys": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "PromptFieldReason": {
            "fields": [
                104
            ],
            "message": [
                104
            ],
            "status": [
                100
            ],
            "__typename": [
                104
            ]
        },
        "PromptStatusReason": {
            "blamed": [
                48
            ],
            "fieldReasons": [
                91
            ],
            "programName": [
                104
            ],
            "status": [
                100
            ],
            "statusReason": [
                104
            ],
            "__typename": [
                104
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
                        77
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
                        104,
                        "String!"
                    ],
                    "paged": [
                        77
                    ]
                }
            ],
            "appRequestActivityActions": [
                104,
                {
                    "id": [
                        104,
                        "String!"
                    ]
                }
            ],
            "appRequestActivityUsers": [
                17,
                {
                    "id": [
                        104,
                        "String!"
                    ]
                }
            ],
            "appRequestIndexes": [
                64,
                {
                    "categories": [
                        104,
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
                        77
                    ]
                }
            ],
            "applicationMetrics": [
                40,
                {
                    "filter": [
                        70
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
                67,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "pageInfo": [
                79
            ],
            "periods": [
                80,
                {
                    "filter": [
                        82
                    ]
                }
            ],
            "programs": [
                89,
                {
                    "filter": [
                        90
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
                104
            ],
            "userIndexes": [
                64,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "__typename": [
                104
            ]
        },
        "ReclaimOutcome": {},
        "RequirementBlame": {
            "fields": [
                104
            ],
            "message": [
                104
            ],
            "promptKey": [
                104
            ],
            "status": [
                100
            ],
            "__typename": [
                104
            ]
        },
        "RequirementPrompt": {
            "actions": [
                98
            ],
            "answered": [
                48
            ],
            "awaitingCorrection": [
                48
            ],
            "configurationData": [
                68
            ],
            "correctionRequirement": [
                59
            ],
            "correctionsCaused": [
                54
            ],
            "data": [
                68,
                {
                    "schemaVersion": [
                        104
                    ]
                }
            ],
            "description": [
                104
            ],
            "fetchedData": [
                68,
                {
                    "schemaVersion": [
                        104
                    ]
                }
            ],
            "gatheredConfigData": [
                68
            ],
            "hasSavedData": [
                48
            ],
            "id": [
                63
            ],
            "invalidated": [
                48
            ],
            "invalidatedByPromptKey": [
                104
            ],
            "invalidatedReason": [
                104
            ],
            "key": [
                104
            ],
            "moot": [
                48
            ],
            "navTitle": [
                104
            ],
            "noDisplay": [
                48
            ],
            "optOut": [
                48
            ],
            "preloadData": [
                68,
                {
                    "schemaVersion": [
                        104
                    ]
                }
            ],
            "prestageData": [
                68,
                {
                    "schemaVersion": [
                        104
                    ]
                }
            ],
            "requirement": [
                44
            ],
            "title": [
                104
            ],
            "visibility": [
                93
            ],
            "__typename": [
                104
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
                104
            ]
        },
        "RequirementPromptFilter": {
            "answered": [
                48
            ],
            "appRequestIds": [
                63
            ],
            "applicationIds": [
                63
            ],
            "ids": [
                63
            ],
            "promptKeys": [
                104
            ],
            "reachable": [
                48
            ],
            "requirementIds": [
                63
            ],
            "__typename": [
                104
            ]
        },
        "RequirementStatus": {},
        "RequirementType": {},
        "ReverseBlocker": {
            "programKey": [
                104
            ],
            "title": [
                104
            ],
            "__typename": [
                104
            ]
        },
        "RoleActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "String": {},
        "ValidatedAnnouncementResponse": {
            "announcement": [
                22
            ],
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "ValidatedAppRequestResponse": {
            "appRequest": [
                25
            ],
            "applicantNotified": [
                48
            ],
            "correctionImpact": [
                55
            ],
            "messages": [
                73
            ],
            "reclaimOutcome": [
                95
            ],
            "statusReasons": [
                92
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "ValidatedConfigurationResponse": {
            "configuration": [
                51
            ],
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "ValidatedNoteResponse": {
            "messages": [
                73
            ],
            "note": [
                75
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "ValidatedPeriodResponse": {
            "messages": [
                73
            ],
            "period": [
                80
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        },
        "ValidatedResponse": {
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                104
            ]
        }
    }
}