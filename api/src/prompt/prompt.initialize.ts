import { Queryable } from 'mysql2-async'
import { DatabaseMigration } from '../migrations'

export const promptMigrations: DatabaseMigration[] = [
  {
    id: '20250214094100',
    execute: async (db: Queryable) => {
      await db.execute(`
        CREATE TABLE IF NOT EXISTS requirement_prompts (
          id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          appRequestId INT UNSIGNED NOT NULL,
          applicationId INT UNSIGNED NOT NULL,
          requirementId INT UNSIGNED NOT NULL,
          promptKey VARCHAR(255) NOT NULL,
          evaluationOrder SMALLINT UNSIGNED NOT NULL DEFAULT 0,
          answered TINYINT UNSIGNED NOT NULL DEFAULT 0,
          moot TINYINT UNSIGNED NOT NULL DEFAULT 0,
          locked TINYINT UNSIGNED NOT NULL DEFAULT 0,
          invalidated TINYINT UNSIGNED NOT NULL DEFAULT 0,
          invalidatedReason TEXT,
          visibility VARCHAR(50) NOT NULL DEFAULT 'UNREACHABLE',
          FOREIGN KEY (appRequestId) REFERENCES app_requests (id),
          FOREIGN KEY (applicationId) REFERENCES applications (id),
          FOREIGN KEY (requirementId) REFERENCES application_requirements (id),
          INDEX (promptKey)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `)
    }
  },
  {
    // without these, updates by appRequestId + promptKey intersect two single-column indexes and lock
    // that prompt's rows on every request instead of just the target rows, causing deadlocks
    id: '20261012000000',
    execute: async (db: Queryable) => {
      const existing = new Set(await db.getvals<string>("SELECT DISTINCT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'requirement_prompts'"))
      if (!existing.has('appRequestId_promptKey')) await db.execute('ALTER TABLE requirement_prompts ADD INDEX appRequestId_promptKey (appRequestId, promptKey)')
      if (!existing.has('requirementId_promptKey')) await db.execute('ALTER TABLE requirement_prompts ADD INDEX requirementId_promptKey (requirementId, promptKey)')
    }
  },
  {
    // awaitingCorrection: computed by evaluation, this invalidated answer is what holds its application back
    // invalidatedByPromptKey: the prompt whose answer raised the invalidation, so reviewers can be told what they caused
    id: '20261209000000',
    execute: async (db: Queryable) => {
      const existing = new Set(await db.getvals<string>("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'requirement_prompts'"))
      if (!existing.has('invalidatedByPromptKey')) await db.execute('ALTER TABLE requirement_prompts ADD COLUMN invalidatedByPromptKey VARCHAR(255) NULL AFTER invalidatedReason')
      if (!existing.has('awaitingCorrection')) await db.execute('ALTER TABLE requirement_prompts ADD COLUMN awaitingCorrection TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER invalidatedByPromptKey')
    }
  }
]
