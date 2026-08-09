import React, { memo, useCallback, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { deleteTask, getTasks, toggleTaskCompletion } from '../api/taskApi';

import TaskCard from '../components/TaskCard';

import type { Task, TaskCategory } from '../types/task';

import type { MainStackParamList } from '../navigation/AppNavigator';

import { useAuth } from '../context/AuthContext';

/*
 * Navigation props for HomeScreen.
 */
type HomeScreenProps = NativeStackScreenProps<MainStackParamList, 'Home'>;

/*
 * Status filters available to the user.
 */
type TaskFilter = 'all' | 'pending' | 'completed' | 'overdue';

/*
 * Sorting options.
 */
type SortOption = 'deadline' | 'priority' | 'newest';

/*
 * Priority order used when sorting.
 *
 * Higher number means higher priority.
 */
const PRIORITY_ORDER = {
  high: 3,
  medium: 2,
  low: 1,
};

/*
 * Category configuration used by
 * the category filter.
 *
 * Each category carries a short description
 * and a color pair (badge background + icon
 * tint) used to render the colored icon chip
 * in the selector and dropdown.
 */
const CATEGORY_OPTIONS: {
  value: TaskCategory | 'all';
  label: string;
  description: string;
  icon: string;
  bg: string;
  fg: string;
}[] = [
  {
    value: 'all',
    label: 'All Categories',
    description: 'Show tasks from all categories',
    icon: '◉◉',
    bg: '#EDE9FE',
    fg: '#7C3AED',
  },
  {
    value: 'work',
    label: 'Work',
    description: 'Work related tasks',
    icon: '💼',
    bg: '#DBEAFE',
    fg: '#2563EB',
  },
  {
    value: 'study',
    label: 'Study',
    description: 'Study and learning',
    icon: '📖',
    bg: '#D1FAE5',
    fg: '#059669',
  },
  {
    value: 'personal',
    label: 'Personal',
    description: 'Personal tasks',
    icon: '👤',
    bg: '#FEF3C7',
    fg: '#D97706',
  },

  {
    value: 'shopping',
    label: 'Shopping',
    description: 'Shopping & lists',
    icon: '🛒',
    bg: '#EDE9FE',
    fg: '#8B5CF6',
  },

  {
    value: 'other',
    label: 'Others',
    description: 'Other tasks',
    icon: '•••',
    bg: '#F1F5F9',
    fg: '#64748B',
  },
];

/*
 * Check whether a task is overdue.
 *
 * Completed tasks are never considered
 * overdue.
 */
const isTaskOverdue = (task: Task): boolean => {
  if (task.completed) {
    return false;
  }

  const deadline = new Date(task.deadline);

  if (Number.isNaN(deadline.getTime())) {
    return false;
  }

  return deadline.getTime() < Date.now();
};

/*
 * Returns greeting according to the
 * current device local time.
 */
const getGreeting = (): string => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return 'Good morning';
  }

  if (hour >= 12 && hour < 17) {
    return 'Good afternoon';
  }

  if (hour >= 17 && hour < 21) {
    return 'Good evening';
  }

  return 'Good night';
};

interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
}

const SearchBar = memo(({ value, onChangeText, onClear }: SearchBarProps) => (
  <View style={styles.searchContainer}>
    <Text style={styles.searchIcon}>⌕</Text>

    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Search tasks..."
      placeholderTextColor="#94A3B8"
      style={styles.searchInput}
      returnKeyType="search"
      blurOnSubmit={false}
      autoCorrect={false}
      autoCapitalize="none"
      textContentType="none"
      importantForAutofill="no"
      onSubmitEditing={() => {
        // Keep focus and keyboard open.
      }}
    />

    {value.length > 0 ? (
      <Pressable
        onPress={onClear}
        accessibilityRole="button"
        accessibilityLabel="Clear search"
        hitSlop={8}
        style={styles.clearSearchButton}
      >
        <Text style={styles.clearSearchText}>×</Text>
      </Pressable>
    ) : null}
  </View>
));

SearchBar.displayName = 'SearchBar';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  destructive?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmationModal = ({
  visible,
  title,
  message,
  confirmText,
  cancelText = 'Cancel',
  destructive = false,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmationModalProps) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={loading ? undefined : onCancel}
  >
    <View style={styles.modalOverlay}>
      <View style={styles.confirmationCard}>
        <View
          style={[
            styles.confirmationIcon,
            destructive
              ? styles.confirmationIconDanger
              : styles.confirmationIconDefault,
          ]}
        >
          <Text
            style={[
              styles.confirmationIconText,
              destructive
                ? styles.confirmationIconDangerText
                : styles.confirmationIconDefaultText,
            ]}
          >
            {destructive ? '!' : '↪'}
          </Text>
        </View>

        <Text style={styles.confirmationTitle}>{title}</Text>

        <Text style={styles.confirmationMessage}>{message}</Text>

        <View style={styles.confirmationActions}>
          <Pressable
            onPress={onCancel}
            disabled={loading}
            style={({ pressed }) => [
              styles.confirmationCancelButton,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}
          >
            <Text style={styles.confirmationCancelText}>{cancelText}</Text>
          </Pressable>

          <Pressable
            onPress={onConfirm}
            disabled={loading}
            style={({ pressed }) => [
              styles.confirmationConfirmButton,
              destructive && styles.confirmationConfirmDanger,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.confirmationConfirmText}>{confirmText}</Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

const HomeScreen = ({ navigation }: HomeScreenProps) => {
  /*
   * Logged-in user and logout action.
   */
  const { user, logout } = useAuth();

  /*
   * All tasks received from backend.
   */
  const [tasks, setTasks] = useState<Task[]>([]);

  /*
   * Initial loading state.
   */
  const [isLoading, setIsLoading] = useState(true);

  /*
   * Pull-to-refresh state.
   */
  const [isRefreshing, setIsRefreshing] = useState(false);

  /*
   * Task currently being updated/deleted.
   *
   * This prevents duplicate actions.
   */
  const [actionTaskId, setActionTaskId] = useState<string | null>(null);

  /*
   * Current status filter.
   */
  const [filter, setFilter] = useState<TaskFilter>('all');

  /*
   * Current category filter.
   */
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>(
    'all',
  );

  /*
   * Controls category dropdown.
   */
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);

  /*
   * Search text.
   */
  const [searchQuery, setSearchQuery] = useState('');

  /*
   * Task waiting for delete confirmation.
   */
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);

  /*
   * Controls logout confirmation.
   */
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

  /*
   * Current sorting option.
   */
  const [sortOption, setSortOption] = useState<SortOption>('deadline');

  /*
   * Greeting based on device time.
   */
  const [greeting, setGreeting] = useState<string>(() => getGreeting());

  /*
   * Fetch latest tasks from backend.
   */
  const loadTasks = useCallback(async (showLoader = true): Promise<void> => {
    try {
      if (showLoader) {
        setIsLoading(true);
      }

      const data = await getTasks();

      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);

      Alert.alert(
        'Unable to load tasks',
        'Please check your connection and try again.',
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  /*
   * Reload tasks whenever HomeScreen
   * becomes active.
   *
   * Also refresh the greeting every minute
   * using the phone's current time.
   */
  useFocusEffect(
    useCallback(() => {
      loadTasks();

      const updateGreeting = () => {
        setGreeting(getGreeting());
      };

      updateGreeting();

      const greetingTimer = setInterval(updateGreeting, 60 * 1000);

      return () => {
        clearInterval(greetingTimer);
      };
    }, [loadTasks]),
  );

  /*
   * Pull-to-refresh.
   */
  const handleRefresh = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);

    await loadTasks(false);
  }, [loadTasks]);

  /*
   * Mark task as completed/pending.
   */
  const handleToggleComplete = useCallback(
    async (taskId: string): Promise<void> => {
      if (actionTaskId) {
        return;
      }

      try {
        setActionTaskId(taskId);

        const updatedTask = await toggleTaskCompletion(taskId);

        setTasks(currentTasks =>
          currentTasks.map(task => (task._id === taskId ? updatedTask : task)),
        );
      } catch (error) {
        console.error('Failed to update task:', error);

        Alert.alert(
          'Update failed',
          'Unable to update this task. Please try again.',
        );
      } finally {
        setActionTaskId(null);
      }
    },
    [actionTaskId],
  );

  /*
   * Open the custom delete confirmation.
   */
  const handleDelete = useCallback(
    (taskId: string): void => {
      if (actionTaskId) {
        return;
      }

      const task = tasks.find(currentTask => currentTask._id === taskId);

      if (!task) {
        return;
      }

      Keyboard.dismiss();
      setTaskPendingDelete(task);
    },
    [actionTaskId, tasks],
  );

  /*
   * Delete only after explicit confirmation.
   */
  const confirmDelete = useCallback(async (): Promise<void> => {
    if (!taskPendingDelete || actionTaskId) {
      return;
    }

    const taskId = taskPendingDelete._id;

    try {
      setActionTaskId(taskId);

      await deleteTask(taskId);

      setTasks(currentTasks =>
        currentTasks.filter(task => task._id !== taskId),
      );

      setTaskPendingDelete(null);
    } catch (error) {
      console.error('Failed to delete task:', error);

      Alert.alert(
        'Delete failed',
        'Unable to delete this task. Please try again.',
      );
    } finally {
      setActionTaskId(null);
    }
  }, [actionTaskId, taskPendingDelete]);

  /*
   * Dashboard summary.
   */
  const summary = useMemo(() => {
    const pending = tasks.filter(task => !task.completed).length;

    const completed = tasks.filter(task => task.completed).length;

    const overdue = tasks.filter(task => isTaskOverdue(task)).length;

    return {
      total: tasks.length,
      pending,
      completed,
      overdue,
    };
  }, [tasks]);

  /*
   * Apply:
   *
   * 1. Search
   * 2. Status filter
   * 3. Category filter
   * 4. Smart sorting
   */
  const visibleTasks = useMemo(() => {
    let filteredTasks = [...tasks];

    /*
     * Search title and description.
     */
    const query = searchQuery.trim().toLowerCase();

    if (query) {
      filteredTasks = filteredTasks.filter(
        task =>
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query) ||
          task.priority.toLowerCase().includes(query),
      );
    }

    /*
     * Status filter.
     */
    if (filter === 'pending') {
      filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    if (filter === 'completed') {
      filteredTasks = filteredTasks.filter(task => task.completed);
    }

    /*
     * Overdue filter.
     */
    if (filter === 'overdue') {
      filteredTasks = filteredTasks.filter(task => isTaskOverdue(task));
    }

    /*
     * Category filter.
     */
    if (categoryFilter !== 'all') {
      filteredTasks = filteredTasks.filter(
        task => task.category === categoryFilter,
      );
    }

    /*
     * Smart sorting.
     *
     * Overdue pending tasks always
     * appear first.
     */
    filteredTasks.sort((a, b) => {
      const aOverdue = isTaskOverdue(a);

      const bOverdue = isTaskOverdue(b);

      if (aOverdue !== bOverdue) {
        return aOverdue ? -1 : 1;
      }

      /*
       * Priority sorting.
       */
      if (sortOption === 'priority') {
        return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      }

      /*
       * Newest task first.
       */
      if (sortOption === 'newest') {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      /*
       * Default:
       * earliest deadline first.
       */
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });

    return filteredTasks;
  }, [tasks, filter, categoryFilter, searchQuery, sortOption]);

  /*
   * Cycle sorting:
   *
   * Deadline
   * ↓
   * Priority
   * ↓
   * Newest
   * ↓
   * Deadline
   */
  const handleSortPress = () => {
    setSortOption(currentSort => {
      if (currentSort === 'deadline') {
        return 'priority';
      }

      if (currentSort === 'priority') {
        return 'newest';
      }

      return 'deadline';
    });
  };

  /*
   * Display label for current sorting.
   */
  const sortLabel = {
    deadline: 'Deadline',
    priority: 'Priority',
    newest: 'Newest',
  }[sortOption];

  /*
   * Current category label.
   */
  const selectedCategory = CATEGORY_OPTIONS.find(
    item => item.value === categoryFilter,
  );

  /*
   * Open the custom logout confirmation.
   */
  const handleLogout = useCallback(() => {
    if (actionTaskId) {
      return;
    }

    Keyboard.dismiss();
    setShowLogoutConfirmation(true);
  }, [actionTaskId]);

  /*
   * Logout only after explicit confirmation.
   */
  const confirmLogout = useCallback(async (): Promise<void> => {
    try {
      setShowLogoutConfirmation(false);
      await logout();
    } catch (error) {
      console.error('Failed to logout:', error);

      Alert.alert('Logout failed', 'Unable to logout. Please try again.');
    }
  }, [logout]);

  /*
   * Header and filter content
   * displayed above the task list.
   */
  const renderHeader = () => {
    return (
      <View>
        {/* ================= HEADER ================= */}

        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>{greeting} 👋</Text>

            <Text style={styles.title}>Your tasks</Text>

            <Text style={styles.subtitle} numberOfLines={1}>
              {user?.email
                ? `Welcome back, ${user.email}`
                : 'Stay focused. Get things done.'}
            </Text>
          </View>

          <Pressable
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel="Logout"
            style={({ pressed }) => [
              styles.logoutButton,

              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.logoutIcon}>↪</Text>
          </Pressable>
        </View>

        {/* ================= SEARCH ================= */}

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />

        {/* ================= SUMMARY ================= */}

        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{summary.total}</Text>

            <Text style={styles.summaryLabel}>Total</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, styles.pendingValue]}>
              {summary.pending}
            </Text>

            <Text style={styles.summaryLabel}>Pending</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, styles.overdueValue]}>
              {summary.overdue}
            </Text>

            <Text style={styles.summaryLabel}>Overdue</Text>
          </View>
        </View>

        {/* ================= TASK HEADER ================= */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>My Tasks</Text>

            <Text style={styles.sectionSubtitle}>
              {summary.completed} completed
            </Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('AddTask')}
            accessibilityRole="button"
            accessibilityLabel="Add a new task"
            style={({ pressed }) => [
              styles.addButton,

              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.addButtonIcon}>+</Text>

            <Text style={styles.addButtonText}>Add Task</Text>
          </Pressable>
        </View>

        {/* ================= STATUS FILTER ================= */}

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Filter tasks</Text>

          <View style={styles.statusFilterRow}>
            {(
              [
                ['all', 'All'],
                ['pending', 'Pending'],
                ['completed', 'Completed'],
                ['overdue', 'Overdue'],
              ] as const
            ).map(([value, label]) => {
              const selected = filter === value;

              return (
                <Pressable
                  key={value}
                  onPress={() => setFilter(value)}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected,
                  }}
                  style={({ pressed }) => [
                    styles.statusFilterButton,

                    selected && styles.statusFilterButtonSelected,

                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusFilterText,

                      selected && styles.statusFilterTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ================= CATEGORY SELECTOR ================= */}
        {/* Category filter control. Filtering logic remains unchanged. */}
        <Text style={styles.categoryHeading}>CATEGORY</Text>

        <Pressable
          onPress={() => setShowCategoryFilter(current => !current)}
          accessibilityRole="button"
          accessibilityLabel={`Task category: ${
            selectedCategory?.label ?? 'All Categories'
          }`}
          accessibilityState={{
            expanded: showCategoryFilter,
          }}
          style={({ pressed }) => [
            styles.categorySelector,
            showCategoryFilter && styles.categorySelectorOpen,
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.categorySelectorIcon,
              {
                backgroundColor: selectedCategory?.bg ?? '#EDE9FE',
              },
            ]}
          >
            <Text
              style={[
                styles.categorySelectorIconText,
                { color: selectedCategory?.fg ?? '#7C3AED' },
              ]}
            >
              {selectedCategory?.icon ?? '◉◉'}
            </Text>
          </View>

          <View style={styles.categorySelectorContent}>
            <Text style={styles.categorySelectorValue} numberOfLines={1}>
              {selectedCategory?.label ?? 'All Categories'}
            </Text>

            <Text style={styles.categorySelectorDescription} numberOfLines={1}>
              {selectedCategory?.description ??
                'Show tasks from all categories'}
            </Text>
          </View>

          <Text
            style={[
              styles.categoryArrow,
              showCategoryFilter && styles.categoryArrowOpen,
            ]}
          >
            ⌄
          </Text>
        </Pressable>

        {/* ================= CATEGORY DROPDOWN ================= */}
        {/* Category options. Selecting an option uses the existing
            categoryFilter state and closes the dropdown. */}
        {showCategoryFilter && (
          <View style={styles.categoryDropdown}>
            <View style={styles.categoryDropdownHandle} />

            {CATEGORY_OPTIONS.map((item, index) => {
              const selected = categoryFilter === item.value;

              const isLast = index === CATEGORY_OPTIONS.length - 1;

              return (
                <Pressable
                  key={item.value}
                  onPress={() => {
                    setCategoryFilter(item.value);
                    setShowCategoryFilter(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${item.label}`}
                  accessibilityState={{
                    selected,
                  }}
                  style={({ pressed }) => [
                    styles.categoryOption,
                    !isLast && styles.categoryOptionDivider,
                    selected && styles.categoryOptionSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.categoryOptionIcon,
                      { backgroundColor: item.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryOptionIconText,
                        { color: item.fg },
                      ]}
                    >
                      {item.icon}
                    </Text>
                  </View>

                  <View style={styles.categoryOptionContent}>
                    <Text
                      style={[
                        styles.categoryOptionText,
                        selected && styles.categoryOptionTextSelected,
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>

                    <Text
                      style={styles.categoryOptionDescription}
                      numberOfLines={1}
                    >
                      {item.description}
                    </Text>
                  </View>

                  {selected && (
                    <Text style={styles.categoryOptionCheck}>✓</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* ================= SORT ================= */}

        <View style={styles.sortRow}>
          <Text style={styles.sortText}>
            Showing {visibleTasks.length}{' '}
            {visibleTasks.length === 1 ? 'task' : 'tasks'}
          </Text>

          <Pressable
            onPress={handleSortPress}
            accessibilityRole="button"
            accessibilityLabel={`Sort by ${sortLabel}`}
            style={({ pressed }) => [
              styles.sortButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.sortLabel}>Sort: {sortLabel}</Text>

            <Text style={styles.sortArrow}>↓</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  /*
   * Empty state shown when no task
   * matches the current filters/search.
   */
  const renderEmptyState = () => {
    if (isLoading) {
      return null;
    }

    const hasSearch = searchQuery.trim().length > 0;

    const hasFilter = filter !== 'all' || categoryFilter !== 'all';

    const isFiltered = hasSearch || hasFilter;

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Text style={styles.emptyIcon}>{isFiltered ? '⌕' : '✓'}</Text>
        </View>

        <Text style={styles.emptyTitle}>
          {hasSearch
            ? 'No matching tasks'
            : filter === 'overdue'
            ? 'No overdue tasks'
            : filter === 'completed'
            ? 'No completed tasks'
            : filter === 'pending'
            ? 'No pending tasks'
            : categoryFilter !== 'all'
            ? `No ${selectedCategory?.label.toLowerCase()} tasks`
            : 'No tasks yet'}
        </Text>

        <Text style={styles.emptyDescription}>
          {hasSearch
            ? 'Try a different search term.'
            : isFiltered
            ? 'Try another filter to see more tasks.'
            : 'Create your first task and start getting things done.'}
        </Text>

        {!isFiltered && (
          <Pressable
            onPress={() => navigation.navigate('AddTask')}
            style={({ pressed }) => [
              styles.emptyButton,

              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.emptyButtonText}>Create your first task</Text>
          </Pressable>
        )}
      </View>
    );
  };

  /*
   * Initial loading screen.
   */
  if (isLoading && tasks.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />

        <Text style={styles.loadingText}>Loading your tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleTasks}
        keyExtractor={item => item._id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDelete}
            disabled={actionTaskId === item._id}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,

          visibleTasks.length === 0 && styles.emptyListContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#2563EB"
            colors={['#2563EB']}
          />
        }
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
      />

      {/* ================= FLOATING ADD BUTTON ================= */}

      <Pressable
        onPress={() => navigation.navigate('AddTask')}
        accessibilityRole="button"
        accessibilityLabel="Create a new task"
        style={({ pressed }) => [
          styles.floatingButton,

          pressed && styles.floatingButtonPressed,
        ]}
      >
        <Text style={styles.floatingButtonIcon}>+</Text>
      </Pressable>

      {/* ================= DELETE CONFIRMATION ================= */}

      <ConfirmationModal
        visible={Boolean(taskPendingDelete)}
        title="Delete task?"
        message={
          taskPendingDelete
            ? `Are you sure you want to delete "${taskPendingDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmText="Delete"
        destructive
        loading={Boolean(
          taskPendingDelete && actionTaskId === taskPendingDelete._id,
        )}
        onCancel={() => {
          if (!actionTaskId) {
            setTaskPendingDelete(null);
          }
        }}
        onConfirm={confirmDelete}
      />

      {/* ================= LOGOUT CONFIRMATION ================= */}

      <ConfirmationModal
        visible={showLogoutConfirmation}
        title="Logout?"
        message="Are you sure you want to logout from this account?"
        confirmText="Logout"
        destructive
        onCancel={() => setShowLogoutConfirmation(false)}
        onConfirm={confirmLogout}
      />
    </View>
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

  listContent: {
    paddingHorizontal: 18,

    paddingTop: 18,

    paddingBottom: 100,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 18,
  },

  headerText: {
    flex: 1,

    paddingRight: 12,
  },

  greeting: {
    color: '#64748B',

    fontSize: 13,

    fontWeight: '600',
  },

  title: {
    marginTop: 3,

    color: '#0F172A',

    fontSize: 28,

    lineHeight: 34,

    fontWeight: '900',

    letterSpacing: -0.8,
  },

  subtitle: {
    marginTop: 3,

    color: '#94A3B8',

    fontSize: 12,
  },

  /* ================= LOGOUT ================= */

  logoutButton: {
    width: 42,
    height: 42,

    borderRadius: 13,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: '#FFFFFF',

    borderWidth: 1,

    borderColor: '#E2E8F0',
  },

  logoutIcon: {
    color: '#475569',

    fontSize: 22,

    fontWeight: '700',
  },

  /* ================= SEARCH ================= */

  searchContainer: {
    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 50,

    paddingHorizontal: 13,

    marginBottom: 18,

    borderWidth: 1,

    borderColor: '#E2E8F0',

    borderRadius: 14,

    backgroundColor: '#FFFFFF',
  },

  searchIcon: {
    fontSize: 15,

    marginRight: 8,
  },

  searchInput: {
    flex: 1,

    paddingVertical: 0,

    color: '#0F172A',

    fontSize: 13,

    fontWeight: '600',
  },

  clearSearchButton: {
    width: 28,
    height: 28,

    alignItems: 'center',

    justifyContent: 'center',

    borderRadius: 14,

    backgroundColor: '#F1F5F9',
  },

  clearSearchText: {
    color: '#64748B',

    fontSize: 20,

    lineHeight: 21,
  },

  /* ================= SUMMARY ================= */

  summaryContainer: {
    flexDirection: 'row',

    gap: 10,

    marginBottom: 25,
  },

  summaryCard: {
    flex: 1,

    minHeight: 78,

    paddingHorizontal: 10,

    paddingVertical: 12,

    justifyContent: 'center',

    alignItems: 'center',

    borderRadius: 16,

    borderWidth: 1,

    borderColor: '#E2E8F0',

    backgroundColor: '#FFFFFF',
  },

  summaryValue: {
    color: '#0F172A',

    fontSize: 22,

    fontWeight: '900',
  },

  pendingValue: {
    color: '#D97706',
  },

  overdueValue: {
    color: '#DC2626',
  },

  summaryLabel: {
    marginTop: 3,

    color: '#94A3B8',

    fontSize: 10,

    fontWeight: '700',
  },

  /* ================= TASK HEADER ================= */

  sectionHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 14,
  },

  sectionTitle: {
    color: '#0F172A',

    fontSize: 20,

    fontWeight: '900',

    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    marginTop: 2,

    color: '#94A3B8',

    fontSize: 11,

    fontWeight: '600',
  },

  /* ================= ADD TASK ================= */

  addButton: {
    minHeight: 38,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 12,

    borderRadius: 11,

    backgroundColor: '#2563EB',
  },

  addButtonIcon: {
    color: '#FFFFFF',

    fontSize: 19,

    lineHeight: 20,

    fontWeight: '500',

    marginRight: 5,
  },

  addButtonText: {
    color: '#FFFFFF',

    fontSize: 11,

    fontWeight: '800',
  },

  /* ================= FILTER ================= */

  filterSection: {
    marginBottom: 14,
  },

  filterTitle: {
    marginBottom: 8,

    color: '#475569',

    fontSize: 11,

    fontWeight: '800',
  },

  statusFilterRow: {
    flexDirection: 'row',

    padding: 4,

    borderRadius: 13,

    backgroundColor: '#E2E8F0',
  },

  statusFilterButton: {
    flex: 1,

    minHeight: 38,

    alignItems: 'center',

    justifyContent: 'center',

    borderRadius: 10,
  },

  statusFilterButtonSelected: {
    backgroundColor: '#FFFFFF',

    shadowColor: '#0F172A',

    shadowOffset: {
      width: 0,
      height: 1,
    },

    shadowOpacity: 0.05,

    shadowRadius: 3,

    elevation: 1,
  },

  statusFilterText: {
    color: '#64748B',

    fontSize: 10,

    fontWeight: '700',
  },

  statusFilterTextSelected: {
    color: '#1D4ED8',

    fontWeight: '800',
  },

  /* ================= CATEGORY SELECTOR ================= */

  categoryHeading: {
    marginBottom: 8,

    color: '#94A3B8',

    fontSize: 11,
    lineHeight: 14,

    fontWeight: '800',

    letterSpacing: 0.8,
  },

  categorySelector: {
    minHeight: 72,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 14,
    paddingVertical: 12,

    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 18,

    backgroundColor: '#FFFFFF',
  },

  categorySelectorOpen: {
    borderColor: '#7C3AED',
  },

  categorySelectorIcon: {
    width: 44,
    height: 44,

    marginRight: 12,

    borderRadius: 14,

    alignItems: 'center',
    justifyContent: 'center',
  },

  categorySelectorIconText: {
    fontSize: 18,
    lineHeight: 22,
  },

  categorySelectorContent: {
    flex: 1,
    minWidth: 0,
  },

  categorySelectorValue: {
    color: '#0F172A',

    fontSize: 16,
    lineHeight: 21,

    fontWeight: '800',
  },

  categorySelectorDescription: {
    marginTop: 2,

    color: '#94A3B8',

    fontSize: 12,
    lineHeight: 16,

    fontWeight: '500',
  },

  categoryArrow: {
    marginLeft: 8,

    color: '#7C3AED',

    fontSize: 18,
    lineHeight: 20,

    fontWeight: '800',
  },

  categoryArrowOpen: {
    transform: [
      {
        rotate: '180deg',
      },
    ],
  },

  /* ================= CATEGORY DROPDOWN ================= */

  categoryDropdown: {
    marginTop: 8,
    paddingHorizontal: 8,
    paddingBottom: 6,

    borderRadius: 20,

    backgroundColor: '#FFFFFF',

    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.1,
    shadowRadius: 18,

    elevation: 6,
  },

  categoryDropdownHandle: {
    width: 36,
    height: 4,

    alignSelf: 'center',

    marginTop: 10,
    marginBottom: 6,

    borderRadius: 2,

    backgroundColor: '#E2E8F0',
  },

  categoryOption: {
    minHeight: 60,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 8,
    paddingVertical: 9,

    borderRadius: 14,
  },

  categoryOptionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  categoryOptionSelected: {
    backgroundColor: '#F5F3FF',
  },

  categoryOptionIcon: {
    width: 38,
    height: 38,

    marginRight: 12,

    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryOptionIconText: {
    fontSize: 15,
    lineHeight: 19,
  },

  categoryOptionContent: {
    flex: 1,
    minWidth: 0,
  },

  categoryOptionText: {
    color: '#0F172A',

    fontSize: 14,
    lineHeight: 18,

    fontWeight: '700',
  },

  categoryOptionTextSelected: {
    color: '#6D28D9',

    fontWeight: '800',
  },

  categoryOptionDescription: {
    marginTop: 1,

    color: '#94A3B8',

    fontSize: 11,
    lineHeight: 15,

    fontWeight: '500',
  },

  categoryOptionCheck: {
    marginLeft: 8,

    color: '#7C3AED',

    fontSize: 16,

    fontWeight: '900',
  },

  /* ================= SORT ================= */

  sortRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 13,
  },

  sortText: {
    color: '#94A3B8',

    fontSize: 11,

    fontWeight: '600',
  },

  sortButton: {
    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 9,

    paddingVertical: 7,

    borderRadius: 9,

    backgroundColor: '#FFFFFF',

    borderWidth: 1,

    borderColor: '#E2E8F0',
  },

  sortLabel: {
    color: '#475569',

    fontSize: 10,

    fontWeight: '700',
  },

  sortArrow: {
    marginLeft: 5,

    color: '#2563EB',

    fontSize: 13,

    fontWeight: '900',
  },

  /* ================= EMPTY ================= */

  emptyContainer: {
    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: 30,

    paddingVertical: 60,
  },

  emptyIconContainer: {
    width: 64,
    height: 64,

    borderRadius: 22,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: '#EFF6FF',
  },

  emptyIcon: {
    color: '#2563EB',

    fontSize: 27,

    fontWeight: '900',
  },

  emptyTitle: {
    marginTop: 17,

    color: '#0F172A',

    fontSize: 18,

    fontWeight: '800',
  },

  emptyDescription: {
    maxWidth: 280,

    marginTop: 7,

    textAlign: 'center',

    color: '#64748B',

    fontSize: 12,

    lineHeight: 18,
  },

  emptyButton: {
    marginTop: 18,

    paddingHorizontal: 16,

    paddingVertical: 11,

    borderRadius: 11,

    backgroundColor: '#2563EB',
  },

  emptyButtonText: {
    color: '#FFFFFF',

    fontSize: 12,

    fontWeight: '800',
  },

  /* ================= LOADING ================= */

  loadingContainer: {
    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: '#F8FAFC',
  },

  loadingText: {
    marginTop: 12,

    color: '#64748B',

    fontSize: 12,

    fontWeight: '600',
  },

  /* ================= FLOATING BUTTON ================= */

  floatingButton: {
    position: 'absolute',

    right: 20,

    bottom: 24,

    width: 58,

    height: 58,

    borderRadius: 20,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: '#2563EB',

    shadowColor: '#0F172A',

    shadowOffset: {
      width: 0,
      height: 5,
    },

    shadowOpacity: 0.18,

    shadowRadius: 10,

    elevation: 7,
  },

  floatingButtonPressed: {
    transform: [
      {
        scale: 0.94,
      },
    ],
  },

  floatingButtonIcon: {
    color: '#FFFFFF',

    fontSize: 30,

    lineHeight: 32,

    fontWeight: '300',
  },

  /* ================= CONFIRMATION MODAL ================= */

  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
  },

  confirmationCard: {
    width: '100%',
    maxWidth: 380,
    padding: 22,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },

  confirmationIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  confirmationIconDefault: {
    backgroundColor: '#EFF6FF',
  },

  confirmationIconDanger: {
    backgroundColor: '#FEF2F2',
  },

  confirmationIconText: {
    fontSize: 21,
    fontWeight: '900',
  },

  confirmationIconDefaultText: {
    color: '#2563EB',
  },

  confirmationIconDangerText: {
    color: '#DC2626',
  },

  confirmationTitle: {
    color: '#0F172A',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '900',
    letterSpacing: -0.3,
  },

  confirmationMessage: {
    marginTop: 8,
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },

  confirmationActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },

  confirmationCancelButton: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },

  confirmationCancelText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '800',
  },

  confirmationConfirmButton: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#2563EB',
  },

  confirmationConfirmDanger: {
    backgroundColor: '#DC2626',
  },

  confirmationConfirmText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  /* ================= COMMON ================= */

  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.55,
  },
});

export default HomeScreen;
