import {
  getAllTasks,
  upsertTaskInDB,
  deleteTaskFromDB,
} from '../database/sqliteService';
import { api } from '../services/apiSimulation';

let syncInProgress = false;
let syncRequestedWhileRunning = false;

const toSyncedTask = (task) => ({
  ...task,
  sortUpdatedAt: task.sortUpdatedAt ?? task.lastUpdated,
  isSynced: 1,
  pendingAction: null,
  deleted: 0,
});

const runSingleSyncPass = async () => {
  const localTasks = await getAllTasks();
  const unsyncedTasks = localTasks.filter((task) => task.isSynced === 0);

  const serverSnapshot = await api.getTasks();
  const serverById = new Map(serverSnapshot.map((task) => [task.id, task]));

  for (const localTask of unsyncedTasks) {
    if (localTask.pendingAction === 'delete' || localTask.deleted === 1) {
      await api.deleteTask(localTask.id);
      await deleteTaskFromDB(localTask.id);
      serverById.delete(localTask.id);
      continue;
    }

    const serverTask = serverById.get(localTask.id);

    if (!serverTask) {
      const syncedTask = toSyncedTask(localTask);
      await api.createTask(syncedTask);
      await upsertTaskInDB(syncedTask);
      serverById.set(syncedTask.id, syncedTask);
      continue;
    }

    if (localTask.lastUpdated >= serverTask.lastUpdated) {
      const syncedTask = toSyncedTask(localTask);
      await api.updateTask(syncedTask);
      await upsertTaskInDB(syncedTask);
      serverById.set(syncedTask.id, syncedTask);
    } else {
      await upsertTaskInDB(toSyncedTask(serverTask));
    }
  }

  const latestServerTasks = await api.getTasks();
  const latestLocalTasks = await getAllTasks();
  const localById = new Map(latestLocalTasks.map((task) => [task.id, task]));

  for (const serverTask of latestServerTasks) {
    const localTask = localById.get(serverTask.id);

    if (!localTask) {
      await upsertTaskInDB(toSyncedTask(serverTask));
      continue;
    }

    if (localTask.isSynced === 1 && localTask.lastUpdated < serverTask.lastUpdated) {
      await upsertTaskInDB(toSyncedTask(serverTask));
    }
  }

  console.log('Sync Completed');
};

export const syncTasks = async () => {
  if (syncInProgress) {
    syncRequestedWhileRunning = true;
    return;
  }

  syncInProgress = true;

  try {
    do {
      syncRequestedWhileRunning = false;
      await runSingleSyncPass();
    } while (syncRequestedWhileRunning);
  } finally {
    syncInProgress = false;
  }
};
