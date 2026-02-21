import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTasksRequest,
  deleteTaskRequest,
  updateTaskRequest,
} from '../../redux/tasksSlice';
import { STRINGS } from '../../constants/strings';
import styles from './styles';

const TaskListScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const tasks = useSelector(state => state.tasks.tasks);
  const loading = useSelector(state => state.tasks.loading);
  const error = useSelector(state => state.tasks.error);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchTasksRequest());
  }, [dispatch]);

  useEffect(() => {
    if (!loading && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [loading, isRefreshing]);

  const onRefresh = () => {
    setIsRefreshing(true);
    dispatch(fetchTasksRequest());
  };

  const toggleStatus = (task) => {
    const pendingAction = task.pendingAction === 'create' ? 'create' : 'update';

    dispatch(updateTaskRequest({
      ...task,
      status: task.status === 'Pending' ? 'Completed' : 'Pending',
      lastUpdated: Date.now(),
      sortUpdatedAt: task.sortUpdatedAt ?? task.lastUpdated,
      isSynced: 0,
      pendingAction,
      deleted: task.deleted ?? 0,
    }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.logoWrap}>
          <Text style={styles.logoText}>{STRINGS.app.logoText}</Text>
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>{STRINGS.app.title}</Text>
          <Text style={styles.headerSubtitle}>{STRINGS.app.subtitle}</Text>
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{STRINGS.taskList.syncFailed}</Text>
          </View>
        ) : null}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={["#151A2D"]}
            tintColor="#151A2D"
            progressBackgroundColor="#FFFFFF"
            progressViewOffset={Platform.OS === 'android' ? 70 : 0}
          />
        }
        ListEmptyComponent={<Text style={styles.emptyText}>{STRINGS.taskList.emptyState}</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <Text style={styles.title}>{item.title}</Text>
              <View style={item.status === 'Completed' ? styles.completedBadge : styles.pendingBadge}>
                <Text style={item.status === 'Completed' ? styles.completedBadgeText : styles.pendingBadgeText}>
                  {item.status}
                </Text>
              </View>
            </View>

            {!!item.description && <Text style={styles.description}>{item.description}</Text>}

            <Text style={styles.metaText}>
              {STRINGS.taskList.updatedPrefix} {new Date(item.lastUpdated).toLocaleString()}
            </Text>

            <View style={styles.syncRow}>
              <View style={item.isSynced ? styles.syncedPill : styles.notSyncedPill}>
                <Text style={item.isSynced ? styles.syncedText : styles.notSyncedText}>
                  {item.isSynced ? STRINGS.taskList.synced : STRINGS.taskList.pendingSync}
                </Text>
              </View>
            </View>

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('AddEdit', { task: item })}
              >
                <Text style={styles.actionText}>
                  {STRINGS.taskList.edit}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => dispatch(deleteTaskRequest(item.id))}
              >
                <Text style={[styles.actionText, styles.deleteText]}>{STRINGS.taskList.delete}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => toggleStatus(item)}
              >
                <Text style={styles.actionText}>
                  {item.status === 'Pending' ? STRINGS.taskList.markComplete : STRINGS.taskList.markPending}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <View style={styles.addCtaWrap}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddEdit')}
        >
          <View style={styles.addBtnIconWrap}>
            <Text style={styles.addBtnIcon}>＋</Text>
          </View>
          <Text style={styles.addBtnText}>{STRINGS.taskList.addTaskCta}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TaskListScreen;