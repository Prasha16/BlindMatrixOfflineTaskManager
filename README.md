# BlindMatrix Offline-First Task Manager

React Native CLI app implementing an offline-first task workflow with local SQLite persistence, Redux state management, and simulated server synchronization.

## Features

- Add task
- Edit task
- Delete task
- Mark complete/incomplete
- List tasks with sync state indicators (`Synced` / `Pending Sync`)
- Pull-to-refresh on task list
- Inline form validation (required + regex + min/max length)

## Tech Stack

- React Native (CLI)
- React Navigation (native stack)
- Redux Toolkit
- Redux-Saga
- SQLite (`react-native-sqlite-storage`)
- NetInfo (`@react-native-community/netinfo`)

## Project Structure

src/
   constants/
      strings.js
   database/
      sqliteService.js
   navigation/
      AppNavigator.js
   redux/
      store.js
      tasksSlice.js
      tasksSaga.js
   screens/
      AddEditTaskScreen/
         index.js
         styles.js
      TaskListScreen/
         index.js
         styles.js
      index.js
   services/
      apiSimulation.js
   sync/
      syncService.js
   utils/
      validation.js
```

## Data Model

Each task stores:

- `id`
- `title`
- `description`
- `status` (`Pending` or `Completed`)
- `lastUpdated`
- `sortUpdatedAt`
- `isSynced` (`0` or `1`)
- `deleted` (`0` or `1`)
- `pendingAction` (`create` / `update` / `delete` / `null`)

## Offline-First Architecture

SQLite is the source of truth for reads and writes.

1. User performs CRUD in UI.
2. App writes immediately to SQLite.
3. Record is marked unsynced (`isSynced = 0`).
4. UI refreshes from local DB (works offline).
5. When online, saga triggers sync and reconciles with server simulation.

## Sync Flow

Implemented in `src/sync/syncService.js` and handled by `src/redux/tasksSaga.js`.

- Push local unsynced changes first.
- Pull latest server snapshot.
- Merge into SQLite.
- Mark synced rows (`isSynced = 1`, `pendingAction = null`).
- Refresh visible list from DB.

The sync service uses a small guard (`syncInProgress` + `syncRequestedWhileRunning`) to avoid overlap and re-run once if new updates happen during an active sync.

## Conflict Resolution

If the same task is changed locally and on the server, we compare `lastUpdated`.

- If local time is newer (or equal), we keep local and push it to server.
- If server time is newer, we update local with server data.

This keeps conflict handling predictable and easy to debug.

## UI Fallback States

- Empty list fallback: “No tasks yet. Add your first task.”
- Sync/error fallback banner on list when sync/fetch fails: app continues showing local data.
- Form validation fallback: inline field errors for invalid title/description.

## Setup

### Prerequisites

- Node.js `>= 22.11.0`
- Android Studio (only if running Android)
- Xcode + CocoaPods (only if running iOS, macOS only)

### Install

```bash
npm install
cd ios && pod install && cd ..
```

### Run

```bash
npm run android
npm run ios
```

To start Metro manually:

```bash
npm run start
```

## Verification Checklist

1. Launch offline.
2. Add, edit, complete/incomplete, and delete tasks.
3. Restart app and confirm persistence.
4. Reconnect internet.
5. Confirm pending items transition to synced.
6. Confirm latest edits are retained after sync.

## Notes

- Simulated API endpoints are in `src/services/apiSimulation.js` (`getTasks`, `createTask`, `updateTask`, `deleteTask`).

