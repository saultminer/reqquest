import { DatabaseMigration } from '../internal.js'

export const applicationMigrations: DatabaseMigration[] = [
  {
    id: '20250211230000',
    async execute (db) {
      await db.execute(`
        CREATE TABLE IF NOT EXISTS applications (
          id INT UNSIGNED NOT NULL PRIMARY KEY AUTO_INCREMENT,
          programKey VARCHAR(255) NOT NULL,
          evaluationOrder SMALLINT UNSIGNED NOT NULL DEFAULT 0,
          appRequestId INT UNSIGNED NOT NULL,
          computedStatus VARCHAR(255) NOT NULL DEFAULT 'PENDING',
          computedStatusReason TEXT,
          computedPhase VARCHAR(255) NOT NULL DEFAULT 'PREQUAL',
          computedIneligiblePhase VARCHAR(255) NULL,
          computedAwaitingCorrection TINYINT(1) NOT NULL DEFAULT 0,
          workflowStage VARCHAR(255) NULL,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          rescindedStatus VARCHAR(16) NULL,
          rescindedReason TEXT NULL,
          restoredReason TEXT NULL,
          INDEX (programKey, evaluationOrder),
          INDEX (computedStatus),
          FOREIGN KEY (appRequestId) REFERENCES app_requests (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `)
    }
  },
  {
    id: '20260715000100',
    async execute (db) {
      const exists = await db.getval("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'applications' AND COLUMN_NAME = 'computedAwaitingCorrection'")
      if (!exists) await db.execute('ALTER TABLE applications ADD COLUMN computedAwaitingCorrection TINYINT(1) NOT NULL DEFAULT 0 AFTER computedIneligiblePhase')
    }
  },
  {
    id: '20261008000000',
    async execute (db) {
      const exists = await db.getval("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'applications' AND COLUMN_NAME = 'ineligiblePreSubmit'")
      if (!exists) {
        await db.execute('ALTER TABLE applications ADD COLUMN ineligiblePreSubmit TINYINT(1) NOT NULL DEFAULT 0 AFTER computedAwaitingCorrection')
        // best available approximation for requests submitted before this column existed - it cannot tell
        // a reviewer-caused applicant requirement failure from one the applicant submitted with
        await db.update(`
          UPDATE applications a
          INNER JOIN app_requests ar ON ar.id = a.appRequestId
          SET a.ineligiblePreSubmit = 1
          WHERE ar.submittedAt IS NOT NULL AND a.computedIneligiblePhase IN ('PREQUAL', 'QUALIFICATION')
        `)
      }
    }
  },
  {
    id: '20261218000000',
    async execute (db) {
      const existing = new Set(await db.getvals<string>("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'applications'"))
      // the reviewer asked for this program to go back to review as soon as the programs locking its questions allow it
      if (!existing.has('reverseRequestedAt')) await db.execute('ALTER TABLE applications ADD COLUMN reverseRequestedAt DATETIME NULL AFTER workflowStage')
      // JSON array of application ids, written by evaluation: the applications whose locks would leave a reverse with nothing to edit
      if (!existing.has('computedReverseBlockedBy')) await db.execute('ALTER TABLE applications ADD COLUMN computedReverseBlockedBy TEXT NULL AFTER reverseRequestedAt')
    }
  }
]
