import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let db;

const ensureDB = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDB() first.');
  }

  return db;
};

const addColumnIfMissing = async (columnName, definition) => {
  try {
    await ensureDB().executeSql(
      `ALTER TABLE tasks ADD COLUMN ${columnName} ${definition};`
    );
  } catch (error) {
    const message = String(error?.message || '');
    if (!message.includes('duplicate column name')) {
      console.log(`Migration skipped for ${columnName}:`, message);
    }
  }
};

const rowsToArray = (rows) => {
  const items = [];
  for (let index = 0; index < rows.length; index++) {
    items.push(rows.item(index));
  }
  return items;
};

export const initDB = async () => {
  db = await SQLite.openDatabase(
    'tasks.db',
    '1.0',
    'Tasks Database',
    200000
  );

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT,
      description TEXT,
      status TEXT,
      lastUpdated INTEGER,
      sortUpdatedAt INTEGER,
      isSynced INTEGER,
      deleted INTEGER DEFAULT 0,
      pendingAction TEXT DEFAULT NULL
    );
  `);

  await addColumnIfMissing('deleted', 'INTEGER DEFAULT 0');
  await addColumnIfMissing('pendingAction', 'TEXT DEFAULT NULL');
  await addColumnIfMissing('sortUpdatedAt', 'INTEGER DEFAULT NULL');

  await db.executeSql(
    `UPDATE tasks SET sortUpdatedAt = lastUpdated WHERE sortUpdatedAt IS NULL;`
  );

  console.log('Database Initialized');
};

export const getDB = () => ensureDB();

export const insertTask = async (task) => {
  const database = getDB();

  await database.executeSql(
    `INSERT OR REPLACE INTO tasks
     (id, title, description, status, lastUpdated, sortUpdatedAt, isSynced, deleted, pendingAction)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      task.id,
      task.title || '',
      task.description || '',
      task.status || 'Pending',
      task.lastUpdated || Date.now(),
      task.sortUpdatedAt ?? task.lastUpdated ?? Date.now(),
      task.isSynced ?? 0,
      task.deleted ?? 0,
      task.pendingAction ?? null,
    ]
  );
};

export const upsertTaskInDB = insertTask;

export const getAllTasks = async () => {
  const database = getDB();

  const results = await database.executeSql(
    `SELECT * FROM tasks ORDER BY sortUpdatedAt DESC, lastUpdated DESC;`
  );
  return rowsToArray(results[0].rows);
};

export const getVisibleTasks = async () => {
  const database = getDB();

  const results = await database.executeSql(
    `SELECT * FROM tasks WHERE deleted = 0 ORDER BY sortUpdatedAt DESC, lastUpdated DESC;`
  );
  return rowsToArray(results[0].rows);
};

export const updateTaskInDB = async (task) => {
  const database = getDB();

  await database.executeSql(
    `UPDATE tasks
     SET title = ?, description = ?, status = ?, lastUpdated = ?, sortUpdatedAt = COALESCE(?, sortUpdatedAt, lastUpdated), isSynced = ?, deleted = ?, pendingAction = ?
     WHERE id = ?;`,
    [
      task.title || '',
      task.description || '',
      task.status || 'Pending',
      task.lastUpdated || Date.now(),
      task.sortUpdatedAt ?? null,
      task.isSynced ?? 0,
      task.deleted ?? 0,
      task.pendingAction ?? null,
      task.id,
    ]
  );
};

export const markTaskDeletedInDB = async (id, timestamp = Date.now()) => {
  const database = getDB();

  await database.executeSql(
    `UPDATE tasks
     SET deleted = 1, pendingAction = 'delete', isSynced = 0, lastUpdated = ?
     WHERE id = ?;`,
    [timestamp, id]
  );
};

export const deleteTaskFromDB = async (id) => {
  const database = getDB();

  await database.executeSql(`DELETE FROM tasks WHERE id = ?;`, [id]);
};
