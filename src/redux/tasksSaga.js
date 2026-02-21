import { all, call, fork, put, takeLatest } from 'redux-saga/effects';
import NetInfo from '@react-native-community/netinfo';
import {
  addTaskFailure,
  addTaskRequest,
  deleteTaskFailure,
  deleteTaskRequest,
  fetchTasksFailure,
  fetchTasksRequest,
  fetchTasksSuccess,
  initializeAppRequest,
  syncNowRequest,
  updateTaskFailure,
  updateTaskRequest,
} from './tasksSlice';
import {
  getVisibleTasks,
  initDB,
  insertTask,
  markTaskDeletedInDB,
  updateTaskInDB,
} from '../database/sqliteService';
import { syncTasks } from '../sync/syncService';

function* refreshVisibleTasks() {
  const tasks = yield call(getVisibleTasks);
  yield put(fetchTasksSuccess(tasks));
}

function* maybeSyncOnline() {
  const networkState = yield call(NetInfo.fetch);
  if (networkState?.isConnected) {
    yield call(syncTasks);
  }
}

function* syncAndRefreshInBackground() {
  try {
    yield call(maybeSyncOnline);
    yield call(refreshVisibleTasks);
  } catch (error) {
    yield put(fetchTasksFailure(error?.message || 'Failed to sync tasks'));
  }
}

function* initializeAppWorker() {
  try {
    yield call(initDB);
    yield call(refreshVisibleTasks);
    yield call(maybeSyncOnline);
    yield call(refreshVisibleTasks);
  } catch (error) {
    yield put(fetchTasksFailure(error?.message || 'Failed to initialize app'));
  }
}

function* fetchTasksWorker() {
  try {
    yield call(refreshVisibleTasks);
  } catch (error) {
    yield put(fetchTasksFailure(error?.message || 'Failed to fetch tasks'));
  }
}

function* addTaskWorker(action) {
  try {
    yield call(insertTask, action.payload);
    yield call(refreshVisibleTasks);
    yield fork(syncAndRefreshInBackground);
  } catch (error) {
    yield put(addTaskFailure(error?.message || 'Failed to add task'));
  }
}

function* updateTaskWorker(action) {
  try {
    yield call(updateTaskInDB, action.payload);
    yield call(refreshVisibleTasks);
    yield fork(syncAndRefreshInBackground);
  } catch (error) {
    yield put(updateTaskFailure(error?.message || 'Failed to update task'));
  }
}

function* deleteTaskWorker(action) {
  try {
    yield call(markTaskDeletedInDB, action.payload, Date.now());
    yield call(refreshVisibleTasks);
    yield fork(syncAndRefreshInBackground);
  } catch (error) {
    yield put(deleteTaskFailure(error?.message || 'Failed to delete task'));
  }
}

function* syncNowWorker() {
  try {
    yield call(maybeSyncOnline);
    yield call(refreshVisibleTasks);
  } catch (error) {
    yield put(fetchTasksFailure(error?.message || 'Failed to sync tasks'));
  }
}

export default function* tasksSaga() {
  yield all([
    takeLatest(initializeAppRequest.type, initializeAppWorker),
    takeLatest(fetchTasksRequest.type, fetchTasksWorker),
    takeLatest(addTaskRequest.type, addTaskWorker),
    takeLatest(updateTaskRequest.type, updateTaskWorker),
    takeLatest(deleteTaskRequest.type, deleteTaskWorker),
    takeLatest(syncNowRequest.type, syncNowWorker),
  ]);
}
