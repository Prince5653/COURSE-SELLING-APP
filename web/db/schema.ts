import { sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core'

export const library = sqliteTable(
  'library',
  {
    learner: text().notNull(),
    course: text().notNull(),
    completed: text().notNull().default('[]'),
  },
  (t) => [primaryKey({ columns: [t.learner, t.course] })],
)

export const studio = sqliteTable('studio', {
  id: text().primaryKey(),
  creator: text().notNull(),
  data: text().notNull(),
  archived: text(),
})
