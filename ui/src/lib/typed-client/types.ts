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
        94,
        99,
        100,
        102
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
                102
            ]
        },
        "AccessControl": {
            "description": [
                102
            ],
            "name": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessControlGroup": {
            "controls": [
                1
            ],
            "description": [
                102
            ],
            "name": [
                102
            ],
            "tags": [
                15
            ],
            "title": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessGrantTag": {
            "category": [
                102
            ],
            "categoryLabel": [
                102
            ],
            "description": [
                102
            ],
            "label": [
                102
            ],
            "tag": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessRole": {
            "actions": [
                101
            ],
            "description": [
                102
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
                102
            ],
            "scope": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessRoleFilter": {
            "groups": [
                102
            ],
            "ids": [
                62
            ],
            "names": [
                102
            ],
            "scopes": [
                102
            ],
            "__typename": [
                102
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
                102
            ],
            "id": [
                62
            ],
            "tags": [
                3
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "AccessRoleGrantCreate": {
            "allow": [
                48
            ],
            "controlGroup": [
                102
            ],
            "controls": [
                102
            ],
            "tags": [
                16
            ],
            "__typename": [
                102
            ]
        },
        "AccessRoleGrantUpdate": {
            "allow": [
                48
            ],
            "controlGroup": [
                102
            ],
            "controls": [
                102
            ],
            "tags": [
                16
            ],
            "__typename": [
                102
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
                102
            ],
            "managers": [
                11
            ],
            "roleId": [
                62
            ],
            "__typename": [
                102
            ]
        },
        "AccessRoleGroupManager": {
            "email": [
                102
            ],
            "fullname": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessRoleInput": {
            "description": [
                102
            ],
            "groups": [
                102
            ],
            "name": [
                102
            ],
            "scope": [
                102
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "AccessTag": {
            "description": [
                102
            ],
            "label": [
                102
            ],
            "value": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessTagCategory": {
            "category": [
                102
            ],
            "description": [
                102
            ],
            "label": [
                102
            ],
            "listable": [
                48
            ],
            "tags": [
                14
            ],
            "__typename": [
                102
            ]
        },
        "AccessTagInput": {
            "category": [
                102
            ],
            "tag": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessUser": {
            "email": [
                102
            ],
            "fullname": [
                102
            ],
            "groups": [
                102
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
                102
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
                102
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
                102
            ],
            "otherIdentifiersByLabel": [
                21
            ],
            "roles": [
                102
            ],
            "search": [
                102
            ],
            "self": [
                48
            ],
            "__typename": [
                102
            ]
        },
        "AccessUserIdentifier": {
            "id": [
                62
            ],
            "label": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AccessUserIdentifierInput": {
            "id": [
                62
            ],
            "label": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "Announcement": {
            "body": [
                102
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
                102
            ],
            "linkText": [
                102
            ],
            "start": [
                60
            ],
            "subject": [
                102
            ],
            "type": [
                102
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "AnnouncementUpdate": {
            "body": [
                102
            ],
            "enabled": [
                48
            ],
            "end": [
                60
            ],
            "link": [
                102
            ],
            "linkText": [
                102
            ],
            "start": [
                60
            ],
            "subject": [
                102
            ],
            "type": [
                102
            ],
            "__typename": [
                102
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
                        102,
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
                        102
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
                96,
                {
                    "promptId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "reclaimOutcome": [
                94
            ],
            "returnedToApplicantAt": [
                60
            ],
            "status": [
                37
            ],
            "statusReason": [
                102
            ],
            "submittedAt": [
                60
            ],
            "updatedAt": [
                60
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "AppRequestActivity": {
            "action": [
                102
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
                102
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
                102
            ]
        },
        "AppRequestActivityFilters": {
            "actions": [
                102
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
                102
            ],
            "users": [
                62
            ],
            "__typename": [
                102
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
                102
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
                102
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
            "returnedToApplicant": [
                48
            ],
            "reviewStarted": [
                48
            ],
            "search": [
                102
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
                102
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
                102
            ],
            "categoryLabel": [
                102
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
                102
            ]
        },
        "AppRequestIndexDestination": {},
        "AppRequestIndexFilter": {
            "category": [
                102
            ],
            "tags": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "AppRequestNoteFilters": {
            "appRequestIds": [
                62
            ],
            "applicants": [
                102
            ],
            "ids": [
                62
            ],
            "__typename": [
                102
            ]
        },
        "AppRequestPhase": {},
        "AppRequestStatus": {},
        "Application": {
            "actions": [
                39
            ],
            "applicantDescription": [
                102
            ],
            "awaitingCorrection": [
                48
            ],
            "completesAfterNonBlocking": [
                48
            ],
            "eligibilityDescription": [
                102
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
                102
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
                102
            ],
            "requirements": [
                44
            ],
            "rescindedReason": [
                102
            ],
            "rescindedStatus": [
                45
            ],
            "restoredReason": [
                102
            ],
            "shortTitle": [
                102
            ],
            "status": [
                46
            ],
            "statusReason": [
                102
            ],
            "title": [
                102
            ],
            "workflowStage": [
                87
            ],
            "workflowStages": [
                87
            ],
            "__typename": [
                102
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
                102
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
                102
            ]
        },
        "ApplicationMetricEntry": {
            "appRequestId": [
                62
            ],
            "applicantFullname": [
                102
            ],
            "applicantId": [
                62
            ],
            "applicantLogin": [
                102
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
                102
            ],
            "periodCode": [
                102
            ],
            "periodId": [
                62
            ],
            "periodName": [
                102
            ],
            "phase": [
                102
            ],
            "programKey": [
                102
            ],
            "status": [
                102
            ],
            "submittedAt": [
                60
            ],
            "updatedAt": [
                60
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "ApplicationPhase": {},
        "ApplicationRequirement": {
            "application": [
                38
            ],
            "blame": [
                102
            ],
            "blameFields": [
                95
            ],
            "configurationData": [
                67
            ],
            "description": [
                102
            ],
            "id": [
                62
            ],
            "key": [
                102
            ],
            "navTitle": [
                102
            ],
            "prompts": [
                96,
                {
                    "filter": [
                        98
                    ]
                }
            ],
            "smartTitle": [
                102
            ],
            "status": [
                99
            ],
            "statusReason": [
                102
            ],
            "title": [
                102
            ],
            "type": [
                100
            ],
            "workflowStage": [
                87
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "Boolean": {},
        "Category": {
            "category": [
                102
            ],
            "label": [
                102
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
                102
            ]
        },
        "CategoryTag": {
            "label": [
                102
            ],
            "tag": [
                102
            ],
            "__typename": [
                102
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
                102
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "ConfigurationFilters": {
            "ids": [
                62
            ],
            "keys": [
                102
            ],
            "periodCodes": [
                102
            ],
            "periodIds": [
                62
            ],
            "__typename": [
                102
            ]
        },
        "CorrectionCaused": {
            "holdsApplication": [
                48
            ],
            "otherProgramsHeld": [
                102
            ],
            "promptKey": [
                102
            ],
            "reason": [
                102
            ],
            "requiresReturn": [
                48
            ],
            "title": [
                102
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "CorrectionImpactProgram": {
            "programKey": [
                102
            ],
            "reason": [
                102
            ],
            "title": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "CorrectionImpactPrompt": {
            "promptKey": [
                102
            ],
            "title": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "CorrectionOutstanding": {
            "programsHeld": [
                102
            ],
            "promptKey": [
                102
            ],
            "reason": [
                102
            ],
            "state": [
                59
            ],
            "title": [
                102
            ],
            "__typename": [
                102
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
                102
            ],
            "categoryLabel": [
                102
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
                        102
                    ]
                }
            ],
            "__typename": [
                102
            ]
        },
        "IndexValue": {
            "label": [
                102
            ],
            "value": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "IneligiblePhases": {},
        "Int": {},
        "JsonData": {},
        "MetricAccessUserFilters": {
            "fullnames": [
                102
            ],
            "ids": [
                62
            ],
            "logins": [
                102
            ],
            "__typename": [
                102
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
                102
            ]
        },
        "MetricPeriodFilters": {
            "codes": [
                102
            ],
            "ids": [
                62
            ],
            "names": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "Mutation": {
            "acceptOffer": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "addNote": [
                106,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ],
                    "content": [
                        102,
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
                104,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "cancelAppRequest": [
                104,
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
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "completeApplication": [
                104,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "completeRequest": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "completeReview": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "createAnnouncement": [
                103,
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
                104,
                {
                    "login": [
                        102,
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
                107,
                {
                    "copyPeriodId": [
                        102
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
                108,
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
                108,
                {
                    "periodId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "markPeriodReviewed": [
                107,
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
            "reclaimFromApplicant": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ],
                    "discardChanges": [
                        48
                    ]
                }
            ],
            "reopenAppRequest": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "reopenApplication": [
                104,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "requestCorrections": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "rescind": [
                104,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ],
                    "reason": [
                        102,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "restore": [
                104,
                {
                    "applicationId": [
                        62,
                        "ID!"
                    ],
                    "reason": [
                        102,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "returnToApplicant": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "returnToNonBlocking": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "returnToOffer": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "returnToReview": [
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "reverseWorkflow": [
                104,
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
                108,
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
                104,
                {
                    "appRequestId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "togglePersistence": [
                106,
                {
                    "noteId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "updateAnnouncement": [
                103,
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
                105,
                {
                    "data": [
                        67,
                        "JsonData!"
                    ],
                    "key": [
                        102,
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
                106,
                {
                    "content": [
                        102,
                        "String!"
                    ],
                    "noteId": [
                        62,
                        "ID!"
                    ]
                }
            ],
            "updatePeriod": [
                107,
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
                108,
                {
                    "disabled": [
                        48,
                        "Boolean!"
                    ],
                    "periodId": [
                        102,
                        "String!"
                    ],
                    "requirementKey": [
                        102,
                        "String!"
                    ]
                }
            ],
            "updatePrompt": [
                104,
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
                102
            ]
        },
        "MutationMessage": {
            "arg": [
                102
            ],
            "message": [
                102
            ],
            "type": [
                73
            ],
            "__typename": [
                102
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
                102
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
                102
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
                102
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
                102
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
                102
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
                102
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
                102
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
                102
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
                102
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
                102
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
                102
            ],
            "ids": [
                62
            ],
            "names": [
                102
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
                102
            ]
        },
        "PeriodProgram": {
            "actions": [
                83
            ],
            "applicantDescription": [
                102
            ],
            "configuration": [
                51
            ],
            "eligibilityDescription": [
                102
            ],
            "enabled": [
                48
            ],
            "key": [
                62
            ],
            "navTitle": [
                102
            ],
            "period": [
                79
            ],
            "requirements": [
                84
            ],
            "shortTitle": [
                102
            ],
            "title": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "PeriodProgramActions": {
            "configure": [
                48
            ],
            "__typename": [
                102
            ]
        },
        "PeriodProgramRequirement": {
            "configuration": [
                51
            ],
            "description": [
                102
            ],
            "enabled": [
                48
            ],
            "key": [
                102
            ],
            "navTitle": [
                102
            ],
            "prompts": [
                85
            ],
            "title": [
                102
            ],
            "type": [
                100
            ],
            "__typename": [
                102
            ]
        },
        "PeriodPrompt": {
            "configuration": [
                51
            ],
            "description": [
                102
            ],
            "key": [
                102
            ],
            "navTitle": [
                102
            ],
            "periodId": [
                102
            ],
            "title": [
                102
            ],
            "__typename": [
                102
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
                102
            ],
            "name": [
                102
            ],
            "openDate": [
                60
            ],
            "__typename": [
                102
            ]
        },
        "PeriodWorkflowStage": {
            "blocking": [
                48
            ],
            "key": [
                102
            ],
            "title": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "Program": {
            "applicantDescription": [
                102
            ],
            "eligibilityDescription": [
                102
            ],
            "key": [
                62
            ],
            "navTitle": [
                102
            ],
            "shortTitle": [
                102
            ],
            "title": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "ProgramFilters": {
            "keys": [
                102
            ],
            "__typename": [
                102
            ]
        },
        "PromptFieldReason": {
            "fields": [
                102
            ],
            "message": [
                102
            ],
            "status": [
                99
            ],
            "__typename": [
                102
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
                102
            ],
            "status": [
                99
            ],
            "statusReason": [
                102
            ],
            "__typename": [
                102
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
                        102,
                        "String!"
                    ],
                    "paged": [
                        76
                    ]
                }
            ],
            "appRequestActivityActions": [
                102,
                {
                    "id": [
                        102,
                        "String!"
                    ]
                }
            ],
            "appRequestActivityUsers": [
                17,
                {
                    "id": [
                        102,
                        "String!"
                    ]
                }
            ],
            "appRequestIndexes": [
                63,
                {
                    "categories": [
                        102,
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
                102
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
                102
            ]
        },
        "ReclaimOutcome": {},
        "RequirementBlame": {
            "fields": [
                102
            ],
            "message": [
                102
            ],
            "promptKey": [
                102
            ],
            "status": [
                99
            ],
            "__typename": [
                102
            ]
        },
        "RequirementPrompt": {
            "actions": [
                97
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
                        102
                    ]
                }
            ],
            "description": [
                102
            ],
            "fetchedData": [
                67,
                {
                    "schemaVersion": [
                        102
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
                102
            ],
            "invalidatedReason": [
                102
            ],
            "key": [
                102
            ],
            "moot": [
                48
            ],
            "navTitle": [
                102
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
                        102
                    ]
                }
            ],
            "prestageData": [
                67,
                {
                    "schemaVersion": [
                        102
                    ]
                }
            ],
            "requirement": [
                44
            ],
            "title": [
                102
            ],
            "visibility": [
                92
            ],
            "__typename": [
                102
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
                102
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
                102
            ],
            "reachable": [
                48
            ],
            "requirementIds": [
                62
            ],
            "__typename": [
                102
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
                102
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
                102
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
                72
            ],
            "reclaimOutcome": [
                94
            ],
            "statusReasons": [
                91
            ],
            "success": [
                48
            ],
            "__typename": [
                102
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
                102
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
                102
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
                102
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
                102
            ]
        }
    }
}