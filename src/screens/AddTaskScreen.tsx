import React, { useState } from 'react';

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { createTask } from '../api/taskApi';

import type { CreateTaskData, TaskCategory, TaskPriority } from '../types/task';

import type { MainStackParamList } from '../navigation/AppNavigator';

import TaskSuccessModal from '../components/TaskSuccessModal';

/*
 * Navigation props for Add Task screen.
 */
type AddTaskScreenProps = NativeStackScreenProps<MainStackParamList, 'AddTask'>;

/*
 * Native date/time picker mode.
 */
type DatePickerMode = 'date' | 'time';

/*
 * Available priorities.
 */
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

/*
 * Available categories.
 *
 * These values MUST match the backend.
 */
const CATEGORIES: {
  value: TaskCategory;
  label: string;
  icon: string;
}[] = [
  {
    value: 'work',
    label: 'Work',
    icon: '💼',
  },
  {
    value: 'study',
    label: 'Study',
    icon: '📚',
  },
  {
    value: 'personal',
    label: 'Personal',
    icon: '👤',
  },
  {
    value: 'shopping',
    label: 'Shopping',
    icon: '🛒',
  },
  {
    value: 'other',
    label: 'Other',
    icon: '•',
  },
];

/*
 * Convert Date into readable date/time.
 */
const formatDateTime = (date: Date): string => {
  return date.toLocaleString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/*
 * Convert priority value into readable text.
 */
const getPriorityLabel = (priority: TaskPriority): string => {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
};

const AddTaskScreen = ({ navigation }: AddTaskScreenProps) => {
  /*
   * Task title.
   */
  const [title, setTitle] = useState('');

  /*
   * Task description.
   */
  const [description, setDescription] = useState('');

  /*
   * Planned task date/time.
   *
   * Defaults to the current device time.
   */
  const [taskDateTime, setTaskDateTime] = useState(new Date());

  /*
   * Deadline defaults to one hour
   * after the task time.
   */
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 60 * 60 * 1000),
  );

  /*
   * Default priority.
   */
  const [priority, setPriority] = useState<TaskPriority>('medium');

  /*
   * Default category.
   *
   * "Other" prevents the task from
   * being created without a category.
   */
  const [category, setCategory] = useState<TaskCategory>('other');

  /*
   * Native date/time picker visibility.
   */
  const [pickerVisible, setPickerVisible] = useState(false);

  /*
   * Current picker mode.
   */
  const [pickerMode, setPickerMode] = useState<DatePickerMode>('date');

  /*
   * Which field opened the picker.
   */
  const [pickerTarget, setPickerTarget] = useState<'task' | 'deadline'>('task');

  /*
   * Prevent duplicate API requests.
   */
  const [isSubmitting, setIsSubmitting] = useState(false);

  /*
   * Validation/API error.
   */
  const [errorMessage, setErrorMessage] = useState('');

  /*
   * Controls custom success modal.
   */
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  /*
   * Open date picker.
   */
  const openDatePicker = (target: 'task' | 'deadline') => {
    setPickerTarget(target);
    setPickerMode('date');
    setPickerVisible(true);
  };

  /*
   * Open time picker.
   */
  const openTimePicker = (target: 'task' | 'deadline') => {
    setPickerTarget(target);
    setPickerMode('time');
    setPickerVisible(true);
  };

  /*
   * Handle native date/time picker.
   */
  const handlePickerChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    /*
     * Android closes its picker automatically.
     */
    if (Platform.OS === 'android') {
      setPickerVisible(false);
    }

    /*
     * User cancelled picker.
     */
    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    if (pickerTarget === 'task') {
      setTaskDateTime(selectedDate);
    } else {
      setDeadline(selectedDate);
    }

    setErrorMessage('');
  };

  /*
   * Validate all required form values.
   */
  const validateForm = (): boolean => {
    const trimmedTitle = title.trim();

    const trimmedDescription = description.trim();

    /*
     * Title is required.
     */
    if (!trimmedTitle) {
      setErrorMessage('Please enter a task title.');

      return false;
    }

    /*
     * Keep title meaningful.
     */
    if (trimmedTitle.length < 3) {
      setErrorMessage('Task title must be at least 3 characters.');

      return false;
    }

    /*
     * Description is required by
     * the current app validation.
     */
    if (!trimmedDescription) {
      setErrorMessage('Please enter a task description.');

      return false;
    }

    /*
     * Deadline must be after
     * the planned task time.
     */
    if (deadline <= taskDateTime) {
      setErrorMessage('Deadline must be after the task date and time.');

      return false;
    }

    /*
     * Category always has a value because
     * "other" is used as the default.
     */
    if (!category) {
      setErrorMessage('Please select a category.');

      return false;
    }

    setErrorMessage('');

    return true;
  };

  /*
   * Create task through backend API.
   */
  const handleCreateTask = async () => {
    /*
     * Prevent duplicate submissions.
     */
    if (isSubmitting) {
      return;
    }

    /*
     * Validate before API request.
     */
    if (!validateForm()) {
      return;
    }

    /*
     * Data sent to backend.
     *
     * Dates are converted to ISO strings.
     */
    const taskData: CreateTaskData = {
      title: title.trim(),

      description: description.trim(),

      dateTime: taskDateTime.toISOString(),

      deadline: deadline.toISOString(),

      priority,

      /*
       * NEW:
       * Send selected category.
       */
      category,
    };

    try {
      setIsSubmitting(true);

      /*
       * Create task.
       */
      await createTask(taskData);

      /*
       * Show custom success modal.
       */
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Failed to create task:', error);

      setErrorMessage('Unable to create the task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /*
   * Close success modal and return home.
   */
  const handleSuccessDone = () => {
    setShowSuccessModal(false);

    navigation.goBack();
  };

  /*
   * Get selected category label.
   */
  const selectedCategoryLabel =
    CATEGORIES.find(item => item.value === category)?.label ?? 'Other';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        {/* ================= HEADER ================= */}

        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Create Task</Text>

            <Text style={styles.headerSubtitle}>
              Add everything you need to stay on track.
            </Text>
          </View>
        </View>

        {/* ================= FORM ================= */}

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {/* ---------- TITLE ---------- */}

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Task title</Text>

            <TextInput
              value={title}
              onChangeText={value => {
                setTitle(value);
                setErrorMessage('');
              }}
              placeholder="e.g. Complete project report"
              placeholderTextColor="#94A3B8"
              maxLength={100}
              style={styles.input}
              returnKeyType="next"
            />

            <Text style={styles.characterCount}>{title.length}/100</Text>
          </View>

          {/* ---------- DESCRIPTION ---------- */}

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Description</Text>

            <TextInput
              value={description}
              onChangeText={value => {
                setDescription(value);
                setErrorMessage('');
              }}
              placeholder="Describe what needs to be completed..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
              maxLength={500}
              style={[styles.input, styles.descriptionInput]}
            />

            <Text style={styles.characterCount}>{description.length}/500</Text>
          </View>

          {/* ---------- TASK DATE & TIME ---------- */}

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Task date & time</Text>

            <View style={styles.dateRow}>
              {/* Task date */}

              <Pressable
                onPress={() => openDatePicker('task')}
                style={({ pressed }) => [
                  styles.dateButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.dateIcon}>▣</Text>

                <View style={styles.dateButtonContent}>
                  <Text style={styles.dateButtonLabel}>Date</Text>

                  <Text style={styles.dateButtonValue}>
                    {taskDateTime.toLocaleDateString([], {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                </View>
              </Pressable>

              {/* Task time */}

              <Pressable
                onPress={() => openTimePicker('task')}
                style={({ pressed }) => [
                  styles.dateButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.dateIcon}>◷</Text>

                <View style={styles.dateButtonContent}>
                  <Text style={styles.dateButtonLabel}>Time</Text>

                  <Text style={styles.dateButtonValue}>
                    {taskDateTime.toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* ---------- DEADLINE ---------- */}

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Deadline</Text>

            <View style={styles.dateRow}>
              {/* Deadline date */}

              <Pressable
                onPress={() => openDatePicker('deadline')}
                style={({ pressed }) => [
                  styles.dateButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.deadlineIcon}>!</Text>

                <View style={styles.dateButtonContent}>
                  <Text style={styles.dateButtonLabel}>Due date</Text>

                  <Text style={styles.dateButtonValue}>
                    {deadline.toLocaleDateString([], {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                </View>
              </Pressable>

              {/* Deadline time */}

              <Pressable
                onPress={() => openTimePicker('deadline')}
                style={({ pressed }) => [
                  styles.dateButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.deadlineIcon}>◷</Text>

                <View style={styles.dateButtonContent}>
                  <Text style={styles.dateButtonLabel}>Due time</Text>

                  <Text style={styles.dateButtonValue}>
                    {deadline.toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </Pressable>
            </View>

            <Text style={styles.previewText}>
              Due {formatDateTime(deadline)}
            </Text>
          </View>

          {/* ---------- PRIORITY ---------- */}

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Priority</Text>

            <View style={styles.priorityContainer}>
              {PRIORITIES.map(item => {
                const isSelected = priority === item;

                return (
                  <Pressable
                    key={item}
                    onPress={() => {
                      setPriority(item);
                      setErrorMessage('');
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{
                      selected: isSelected,
                    }}
                    style={({ pressed }) => [
                      styles.priorityButton,

                      isSelected && styles.priorityButtonSelected,

                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.priorityDot,

                        item === 'high' && styles.highDot,

                        item === 'medium' && styles.mediumDot,

                        item === 'low' && styles.lowDot,
                      ]}
                    />

                    <Text
                      style={[
                        styles.priorityText,

                        isSelected && styles.priorityTextSelected,
                      ]}
                    >
                      {getPriorityLabel(item)}
                    </Text>

                    {isSelected && <Text style={styles.selectedCheck}>✓</Text>}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ---------- CATEGORY ---------- */}

          <View style={styles.fieldContainer}>
            <View style={styles.categoryHeader}>
              <View style={styles.categoryHeaderText}>
                <Text style={styles.label}>Category</Text>

                <Text style={styles.categoryHelper}>Organize your tasks</Text>
              </View>

              <View style={styles.selectedCategoryPill}>
                <Text style={styles.selectedCategoryText}>
                  {selectedCategoryLabel}
                </Text>
              </View>
            </View>

            <View style={styles.categoryGrid}>
              {CATEGORIES.map(item => {
                const isSelected = category === item.value;

                return (
                  <Pressable
                    key={item.value}
                    onPress={() => {
                      setCategory(item.value);

                      setErrorMessage('');
                    }}
                    accessibilityRole="radio"
                    accessibilityLabel={`Category ${item.label}`}
                    accessibilityState={{
                      selected: isSelected,
                    }}
                    style={({ pressed }) => [
                      styles.categoryButton,

                      isSelected && styles.categoryButtonSelected,

                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.categoryIconContainer,

                        isSelected && styles.categoryIconContainerSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryIcon,

                          isSelected && styles.categoryIconSelected,
                        ]}
                      >
                        {item.icon}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.categoryText,

                        isSelected && styles.categoryTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {isSelected && (
                      <View style={styles.categoryCheck}>
                        <Text style={styles.categoryCheckText}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ---------- ERROR ---------- */}

          {errorMessage ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorIcon}>!</Text>

              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* ---------- CREATE BUTTON ---------- */}

          <Pressable
            onPress={handleCreateTask}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Create task"
            style={({ pressed }) => [
              styles.createButton,

              pressed && styles.createButtonPressed,

              isSubmitting && styles.createButtonDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.createButtonText}>Create Task</Text>
            )}
          </Pressable>

          <Text style={styles.footerText}>
            You can update the task status or delete it later from your task
            list.
          </Text>
        </ScrollView>

        {/* ================= DATE PICKER ================= */}

        {pickerVisible ? (
          <DateTimePicker
            value={pickerTarget === 'task' ? taskDateTime : deadline}
            mode={pickerMode}
            display={Platform.OS === 'android' ? 'default' : 'spinner'}
            onChange={handlePickerChange}
          />
        ) : null}

        {/* ================= SUCCESS MODAL ================= */}

        <TaskSuccessModal
          visible={showSuccessModal}
          onDone={handleSuccessDone}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

/* ============================================================
 * STYLES
 * ============================================================ */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,

    backgroundColor: '#FFFFFF',

    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  backButton: {
    width: 42,
    height: 42,

    borderRadius: 13,

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#F1F5F9',
  },

  backIcon: {
    color: '#0F172A',

    fontSize: 32,
    lineHeight: 34,

    fontWeight: '400',
  },

  headerTextContainer: {
    flex: 1,

    marginLeft: 13,
  },

  headerTitle: {
    color: '#0F172A',

    fontSize: 21,
    fontWeight: '800',

    letterSpacing: -0.4,
  },

  headerSubtitle: {
    marginTop: 3,

    color: '#64748B',

    fontSize: 12,
    lineHeight: 17,
  },

  /* ================= CONTENT ================= */

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  fieldContainer: {
    marginBottom: 22,
  },

  label: {
    marginBottom: 8,

    color: '#334155',

    fontSize: 13,
    fontWeight: '800',
  },

  input: {
    minHeight: 52,

    paddingHorizontal: 15,
    paddingVertical: 13,

    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 13,

    backgroundColor: '#FFFFFF',

    color: '#0F172A',

    fontSize: 14,
  },

  descriptionInput: {
    minHeight: 120,

    paddingTop: 14,
  },

  characterCount: {
    marginTop: 5,

    textAlign: 'right',

    color: '#94A3B8',

    fontSize: 10,
    fontWeight: '600',
  },

  /* ================= DATE ================= */

  dateRow: {
    flexDirection: 'row',

    gap: 10,
  },

  dateButton: {
    flex: 1,

    minHeight: 64,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 12,

    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 13,

    backgroundColor: '#FFFFFF',
  },

  dateIcon: {
    width: 32,
    height: 32,

    borderRadius: 9,

    textAlign: 'center',
    textAlignVertical: 'center',

    backgroundColor: '#EFF6FF',
    color: '#2563EB',

    fontSize: 16,
    fontWeight: '800',

    marginRight: 9,
  },

  deadlineIcon: {
    width: 32,
    height: 32,

    borderRadius: 9,

    textAlign: 'center',
    textAlignVertical: 'center',

    backgroundColor: '#FFF7ED',
    color: '#EA580C',

    fontSize: 16,
    fontWeight: '900',

    marginRight: 9,
  },

  dateButtonContent: {
    flex: 1,
  },

  dateButtonLabel: {
    color: '#94A3B8',

    fontSize: 10,
    fontWeight: '700',

    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },

  dateButtonValue: {
    marginTop: 3,

    color: '#334155',

    fontSize: 12,
    fontWeight: '700',
  },

  previewText: {
    marginTop: 8,

    color: '#64748B',

    fontSize: 11,
    fontWeight: '600',
  },

  /* ================= PRIORITY ================= */

  priorityContainer: {
    flexDirection: 'row',

    gap: 8,
  },

  priorityButton: {
    flex: 1,

    minHeight: 48,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 8,

    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,

    backgroundColor: '#FFFFFF',
  },

  priorityButtonSelected: {
    borderColor: '#2563EB',

    backgroundColor: '#EFF6FF',
  },

  priorityDot: {
    width: 8,
    height: 8,

    borderRadius: 4,

    marginRight: 6,
  },

  highDot: {
    backgroundColor: '#EF4444',
  },

  mediumDot: {
    backgroundColor: '#F59E0B',
  },

  lowDot: {
    backgroundColor: '#22C55E',
  },

  priorityText: {
    color: '#64748B',

    fontSize: 12,
    fontWeight: '700',
  },

  priorityTextSelected: {
    color: '#1D4ED8',
  },

  selectedCheck: {
    marginLeft: 5,

    color: '#2563EB',

    fontSize: 13,
    fontWeight: '900',
  },

  /* ================= CATEGORY ================= */

  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',

    marginBottom: 11,
  },

  categoryHeaderText: {
    flex: 1,
  },

  categoryHelper: {
    marginTop: -4,

    color: '#94A3B8',

    fontSize: 10,
    lineHeight: 15,

    fontWeight: '500',
  },

  selectedCategoryPill: {
    marginTop: 1,

    paddingHorizontal: 9,
    paddingVertical: 5,

    borderRadius: 8,

    backgroundColor: '#EFF6FF',
  },

  selectedCategoryText: {
    color: '#2563EB',

    fontSize: 10,
    fontWeight: '800',
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',

    gap: 9,
  },

  categoryButton: {
    flexGrow: 1,
    flexBasis: '30%',

    minWidth: 95,
    minHeight: 76,

    alignItems: 'center',
    justifyContent: 'center',

    position: 'relative',

    paddingHorizontal: 7,

    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 15,

    backgroundColor: '#FFFFFF',
  },

  categoryButtonSelected: {
    borderColor: '#2563EB',

    backgroundColor: '#EFF6FF',
  },

  categoryIconContainer: {
    width: 34,
    height: 34,

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: 10,

    backgroundColor: '#F8FAFC',
  },

  categoryIconContainerSelected: {
    backgroundColor: '#DBEAFE',
  },

  categoryIcon: {
    fontSize: 17,

    color: '#64748B',
  },

  categoryIconSelected: {
    color: '#1D4ED8',
  },

  categoryText: {
    marginTop: 6,

    color: '#475569',

    fontSize: 10,
    fontWeight: '700',

    textAlign: 'center',
  },

  categoryTextSelected: {
    color: '#1D4ED8',
  },

  categoryCheck: {
    position: 'absolute',

    top: 6,
    right: 6,

    width: 17,
    height: 17,

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: 9,

    backgroundColor: '#2563EB',
  },

  categoryCheckText: {
    color: '#FFFFFF',

    fontSize: 10,
    lineHeight: 12,

    fontWeight: '900',
  },

  /* ================= ERROR ================= */

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',

    padding: 12,
    marginBottom: 18,

    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,

    backgroundColor: '#FEF2F2',
  },

  errorIcon: {
    width: 19,
    height: 19,

    borderRadius: 10,

    textAlign: 'center',
    textAlignVertical: 'center',

    backgroundColor: '#DC2626',
    color: '#FFFFFF',

    fontSize: 11,
    fontWeight: '900',

    marginRight: 8,
  },

  errorText: {
    flex: 1,

    color: '#B91C1C',

    fontSize: 12,
    lineHeight: 18,

    fontWeight: '600',
  },

  /* ================= CREATE BUTTON ================= */

  createButton: {
    minHeight: 54,

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: 14,

    backgroundColor: '#2563EB',
  },

  createButtonPressed: {
    opacity: 0.8,
  },

  createButtonDisabled: {
    opacity: 0.6,
  },

  createButtonText: {
    color: '#FFFFFF',

    fontSize: 15,
    fontWeight: '800',
  },

  footerText: {
    marginTop: 12,

    textAlign: 'center',

    color: '#94A3B8',

    fontSize: 10,
    lineHeight: 15,
  },

  /* ================= COMMON ================= */

  pressed: {
    opacity: 0.7,
  },
});

export default AddTaskScreen;
