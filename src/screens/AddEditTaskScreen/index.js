import React, { useLayoutEffect, useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { addTaskRequest, updateTaskRequest } from '../../redux/tasksSlice';
import uuid from 'react-native-uuid';
import { validateDescription, validateTaskInput, validateTitle } from '../../utils/validation';
import { STRINGS } from '../../constants/strings';
import styles from './styles';

const AddEditTaskScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const existingTask = route.params?.task;

  const [title, setTitle] = useState(existingTask?.title || '');
  const [description, setDescription] = useState(existingTask?.description || '');
  const [errors, setErrors] = useState({ title: '', description: '' });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: existingTask ? STRINGS.addEditTask.editTitle : STRINGS.addEditTask.addTitle,
    });
  }, [navigation, existingTask]);

  const handleSave = () => {
    const validation = validateTaskInput({ title, description });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({ title: '', description: '' });

    const now = Date.now();

    if (existingTask) {
      const pendingAction = existingTask.pendingAction === 'create'
        ? 'create'
        : 'update';

      dispatch(updateTaskRequest({
        ...existingTask,
        title: title.trim(),
        description: description.trim(),
        lastUpdated: now,
        sortUpdatedAt: now,
        isSynced: 0,
        pendingAction,
        deleted: existingTask.deleted ?? 0,
      }));
    } else {
      dispatch(addTaskRequest({
        id: uuid.v4(),
        title: title.trim(),
        description: description.trim(),
        status: 'Pending',
        lastUpdated: now,
        sortUpdatedAt: now,
        isSynced: 0,
        pendingAction: 'create',
        deleted: 0,
      }));
    }

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.formCard}>
        <Text style={styles.heading}>
          {existingTask ? STRINGS.addEditTask.editTitle : STRINGS.addEditTask.addTitle}
        </Text>
        <Text style={styles.subHeading}>{STRINGS.addEditTask.headingSubtext}</Text>

        <Text style={styles.label}>{STRINGS.addEditTask.titleLabel}</Text>
        <TextInput
          placeholder={STRINGS.addEditTask.titlePlaceholder}
          placeholderTextColor="#9AA0B4"
          value={title}
          onChangeText={(value) => {
            setTitle(value);
            setErrors((prev) => ({ ...prev, title: validateTitle(value) }));
          }}
          onBlur={() => setErrors((prev) => ({ ...prev, title: validateTitle(title) }))}
          maxLength={STRINGS.limits.taskTitleMaxLength}
          style={[styles.input, errors.title ? styles.inputError : null]}
        />
        <Text style={styles.counterText}>
          {title.length}/{STRINGS.limits.taskTitleMaxLength}
        </Text>
        {!!errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

        <Text style={styles.label}>{STRINGS.addEditTask.descriptionLabel}</Text>
        <TextInput
          placeholder={STRINGS.addEditTask.descriptionPlaceholder}
          placeholderTextColor="#9AA0B4"
          value={description}
          onChangeText={(value) => {
            setDescription(value);
            setErrors((prev) => ({ ...prev, description: validateDescription(value) }));
          }}
          onBlur={() => setErrors((prev) => ({ ...prev, description: validateDescription(description) }))}
          maxLength={STRINGS.limits.taskDescriptionMaxLength}
          style={[styles.input, styles.textarea, errors.description ? styles.inputError : null]}
          multiline
        />
        <Text style={styles.counterText}>
          {description.length}/{STRINGS.limits.taskDescriptionMaxLength}
        </Text>
        {!!errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>
          {existingTask ? STRINGS.addEditTask.updateTask : STRINGS.addEditTask.createTask}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddEditTaskScreen;