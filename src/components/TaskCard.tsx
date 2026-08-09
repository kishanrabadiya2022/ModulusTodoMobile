import React from 'react';

import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Task, TaskCategory } from '../types/task';

import PriorityBadge from './PriorityBadge';

interface TaskCardProps {
  task: Task;

  onToggleComplete: (taskId: string) => void;

  onDelete: (taskId: string) => void;

  disabled?: boolean;
}

/*
 * Category information used by the UI.
 *
 * Values must match the backend.
 */
const CATEGORY_CONFIG: Record<
  TaskCategory,
  {
    label: string;
    icon: string;
  }
> = {
  work: {
    label: 'Work',
    icon: '💼',
  },

  study: {
    label: 'Study',
    icon: '📚',
  },

  personal: {
    label: 'Personal',
    icon: '👤',
  },

  shopping: {
    label: 'Shopping',
    icon: '🛒',
  },

  other: {
    label: 'Other',
    icon: '•',
  },
};

/*
 * Format a date in the user's
 * device/local timezone.
 */
const formatDateTime = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return date.toLocaleString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/*
 * Check whether an incomplete task
 * has already passed its deadline.
 *
 * Completed tasks are never shown
 * as overdue.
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
 * Get a short human-readable deadline
 * message for the card.
 */
const getDeadlineLabel = (task: Task): string => {
  if (task.completed) {
    return 'Completed';
  }

  if (isTaskOverdue(task)) {
    return 'Overdue';
  }

  const deadline = new Date(task.deadline);

  if (Number.isNaN(deadline.getTime())) {
    return 'Invalid deadline';
  }

  const now = new Date();

  /*
   * Show "Due today" when the deadline
   * falls on today's date.
   */
  const isToday =
    deadline.getDate() === now.getDate() &&
    deadline.getMonth() === now.getMonth() &&
    deadline.getFullYear() === now.getFullYear();

  if (isToday) {
    return 'Due today';
  }

  /*
   * Show "Due tomorrow" when applicable.
   */
  const tomorrow = new Date(now);

  tomorrow.setDate(tomorrow.getDate() + 1);

  const isTomorrow =
    deadline.getDate() === tomorrow.getDate() &&
    deadline.getMonth() === tomorrow.getMonth() &&
    deadline.getFullYear() === tomorrow.getFullYear();

  if (isTomorrow) {
    return 'Due tomorrow';
  }

  return 'Upcoming';
};

const TaskCard = ({
  task,
  onToggleComplete,
  onDelete,
  disabled = false,
}: TaskCardProps) => {
  /*
   * Calculate these once for the current
   * render so the JSX stays readable.
   */
  const overdue = isTaskOverdue(task);

  const category = CATEGORY_CONFIG[task.category] ?? CATEGORY_CONFIG.other;

  const deadlineLabel = getDeadlineLabel(task);

  /*
   * Delete action.
   *
   * HomeScreen owns the confirmation modal.
   * TaskCard only notifies HomeScreen that
   * the user requested deletion.
   */
  const handleDelete = () => {
    if (disabled) {
      return;
    }

    onDelete(task._id);
  };

  /*
   * Toggle completed/pending state.
   */
  const handleToggleComplete = () => {
    if (disabled) {
      return;
    }

    onToggleComplete(task._id);
  };

  return (
    <View
      style={[
        styles.card,

        task.completed && styles.completedCard,

        overdue && styles.overdueCard,
      ]}
    >
      {/* =====================================================
          TOP META ROW
         ===================================================== */}

      <View style={styles.topRow}>
        <View style={styles.metaLeft}>
          {/* Category */}

          <View
            style={[
              styles.categoryBadge,

              task.completed && styles.categoryBadgeCompleted,

              overdue && styles.categoryBadgeOverdue,
            ]}
          >
            <Text style={styles.categoryIcon}>{category.icon}</Text>

            <Text
              style={[
                styles.categoryText,

                task.completed && styles.categoryTextCompleted,

                overdue && styles.categoryTextOverdue,
              ]}
            >
              {category.label}
            </Text>
          </View>

          {/* Priority */}

          <PriorityBadge priority={task.priority} />
        </View>

        {/* Delete */}

        <Pressable
          onPress={handleDelete}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.title}`}
          hitSlop={8}
          style={({ pressed }) => [
            styles.moreButton,

            pressed && styles.pressed,

            disabled && styles.disabled,
          ]}
        >
          <Text style={styles.moreIcon}>⋮</Text>
        </Pressable>
      </View>

      {/* =====================================================
          TITLE
         ===================================================== */}

      <Text
        numberOfLines={2}
        style={[styles.title, task.completed && styles.completedTitle]}
      >
        {task.title}
      </Text>

      {/* =====================================================
          DESCRIPTION
         ===================================================== */}

      {task.description ? (
        <Text
          numberOfLines={2}
          style={[
            styles.description,

            task.completed && styles.completedDescription,
          ]}
        >
          {task.description}
        </Text>
      ) : null}

      {/* =====================================================
          TIME / DEADLINE
         ===================================================== */}

      <View style={[styles.dateSection, overdue && styles.overdueDateSection]}>
        {/* Task time */}

        <View style={styles.dateRow}>
          <View style={styles.dateIcon}>
            <Text style={styles.dateIconText}>◷</Text>
          </View>

          <View style={styles.dateContent}>
            <Text style={styles.dateLabel}>Task time</Text>

            <Text
              style={[
                styles.dateValue,

                task.completed && styles.completedDateValue,
              ]}
            >
              {formatDateTime(task.dateTime)}
            </Text>
          </View>
        </View>

        {/* Deadline */}

        <View style={styles.dateRow}>
          <View style={[styles.deadlineIcon, overdue && styles.overdueIcon]}>
            <Text
              style={[
                styles.deadlineIconText,

                overdue && styles.overdueIconText,
              ]}
            >
              !
            </Text>
          </View>

          <View style={styles.dateContent}>
            <View style={styles.deadlineHeader}>
              <Text style={styles.dateLabel}>Deadline</Text>

              {/* Dynamic deadline state */}

              <View
                style={[
                  styles.deadlineStatus,

                  overdue && styles.deadlineStatusOverdue,

                  task.completed && styles.deadlineStatusCompleted,
                ]}
              >
                <Text
                  style={[
                    styles.deadlineStatusText,

                    overdue && styles.deadlineStatusTextOverdue,

                    task.completed && styles.deadlineStatusTextCompleted,
                  ]}
                >
                  {deadlineLabel}
                </Text>
              </View>
            </View>

            <Text
              style={[
                styles.dateValue,

                overdue && styles.overdueDateValue,

                task.completed && styles.completedDateValue,
              ]}
            >
              {formatDateTime(task.deadline)}
            </Text>
          </View>
        </View>
      </View>

      {/* =====================================================
          BOTTOM ACTION
         ===================================================== */}

      <View style={styles.bottomRow}>
        <Pressable
          onPress={handleToggleComplete}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={
            task.completed
              ? `Mark ${task.title} as pending`
              : `Mark ${task.title} as completed`
          }
          style={({ pressed }) => [
            styles.completeButton,

            task.completed && styles.completedButton,

            pressed && styles.pressed,

            disabled && styles.disabled,
          ]}
        >
          <View style={[styles.checkbox, task.completed && styles.checkedBox]}>
            {task.completed ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>

          <Text
            style={[
              styles.completeText,

              task.completed && styles.completedCompleteText,
            ]}
          >
            {task.completed ? 'Completed' : 'Mark as complete'}
          </Text>
        </Pressable>

        {/* Status */}

        {task.completed ? (
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>DONE</Text>
          </View>
        ) : overdue ? (
          <View style={styles.overdueBadge}>
            <Text style={styles.overdueBadgeText}>OVERDUE</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

/* ============================================================
 * STYLES
 * ============================================================ */

const styles = StyleSheet.create({
  /* ================= CARD ================= */

  card: {
    width: '100%',

    padding: 17,

    marginBottom: 14,

    borderRadius: 20,

    borderWidth: 1,
    borderColor: '#E2E8F0',

    backgroundColor: '#FFFFFF',

    shadowColor: '#0F172A',

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.04,

    shadowRadius: 8,

    elevation: 2,
  },

  completedCard: {
    backgroundColor: '#F8FAFC',

    borderColor: '#E2E8F0',
  },

  overdueCard: {
    borderColor: '#FECACA',
  },

  /* ================= TOP ROW ================= */

  topRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 12,
  },

  metaLeft: {
    flex: 1,

    flexDirection: 'row',

    alignItems: 'center',

    flexWrap: 'wrap',

    gap: 7,

    paddingRight: 8,
  },

  /* ================= CATEGORY ================= */

  categoryBadge: {
    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 27,

    paddingHorizontal: 9,

    borderRadius: 8,

    backgroundColor: '#EFF6FF',
  },

  categoryBadgeCompleted: {
    backgroundColor: '#F1F5F9',
  },

  categoryBadgeOverdue: {
    backgroundColor: '#FEF2F2',
  },

  categoryIcon: {
    marginRight: 4,

    fontSize: 12,
  },

  categoryText: {
    color: '#2563EB',

    fontSize: 10,

    fontWeight: '800',
  },

  categoryTextCompleted: {
    color: '#64748B',
  },

  categoryTextOverdue: {
    color: '#DC2626',
  },

  /* ================= DELETE ================= */

  moreButton: {
    width: 34,
    height: 34,

    borderRadius: 10,

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#F8FAFC',
  },

  moreIcon: {
    marginTop: -7,

    color: '#64748B',

    fontSize: 22,

    fontWeight: '700',
  },

  /* ================= TITLE ================= */

  title: {
    color: '#111827',

    fontSize: 17,

    lineHeight: 23,

    fontWeight: '800',

    letterSpacing: -0.2,
  },

  completedTitle: {
    color: '#64748B',

    textDecorationLine: 'line-through',
  },

  description: {
    marginTop: 6,

    color: '#64748B',

    fontSize: 13,

    lineHeight: 19,
  },

  completedDescription: {
    color: '#94A3B8',
  },

  /* ================= DATES ================= */

  dateSection: {
    marginTop: 17,

    paddingTop: 14,

    borderTopWidth: 1,

    borderTopColor: '#F1F5F9',

    gap: 12,
  },

  overdueDateSection: {
    borderTopColor: '#FEE2E2',
  },

  dateRow: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  dateIcon: {
    width: 30,
    height: 30,

    borderRadius: 9,

    backgroundColor: '#EFF6FF',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 10,
  },

  dateIconText: {
    color: '#2563EB',

    fontSize: 17,

    fontWeight: '700',
  },

  deadlineIcon: {
    width: 30,
    height: 30,

    borderRadius: 9,

    backgroundColor: '#FFF7ED',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 10,
  },

  overdueIcon: {
    backgroundColor: '#FEE2E2',
  },

  deadlineIconText: {
    color: '#EA580C',

    fontSize: 15,

    fontWeight: '900',
  },

  overdueIconText: {
    color: '#DC2626',
  },

  dateContent: {
    flex: 1,
  },

  dateLabel: {
    color: '#94A3B8',

    fontSize: 10,

    fontWeight: '700',

    textTransform: 'uppercase',

    letterSpacing: 0.5,
  },

  dateValue: {
    marginTop: 2,

    color: '#334155',

    fontSize: 13,

    fontWeight: '600',
  },

  completedDateValue: {
    color: '#94A3B8',
  },

  overdueDateValue: {
    color: '#DC2626',

    fontWeight: '800',
  },

  deadlineHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginRight: 4,
  },

  /* ================= DEADLINE STATUS ================= */

  deadlineStatus: {
    paddingHorizontal: 7,

    paddingVertical: 3,

    borderRadius: 6,

    backgroundColor: '#F1F5F9',
  },

  deadlineStatusOverdue: {
    backgroundColor: '#FEE2E2',
  },

  deadlineStatusCompleted: {
    backgroundColor: '#ECFDF3',
  },

  deadlineStatusText: {
    color: '#64748B',

    fontSize: 8,

    fontWeight: '900',

    letterSpacing: 0.3,
  },

  deadlineStatusTextOverdue: {
    color: '#DC2626',
  },

  deadlineStatusTextCompleted: {
    color: '#15803D',
  },

  /* ================= BOTTOM ================= */

  bottomRow: {
    minHeight: 44,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginTop: 17,

    paddingTop: 13,

    borderTopWidth: 1,

    borderTopColor: '#F1F5F9',
  },

  completeButton: {
    flexDirection: 'row',

    alignItems: 'center',

    paddingVertical: 4,
  },

  completedButton: {
    opacity: 0.9,
  },

  checkbox: {
    width: 22,
    height: 22,

    borderRadius: 7,

    borderWidth: 1.5,

    borderColor: '#CBD5E1',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 9,

    backgroundColor: '#FFFFFF',
  },

  checkedBox: {
    borderColor: '#16A34A',

    backgroundColor: '#16A34A',
  },

  checkmark: {
    color: '#FFFFFF',

    fontSize: 13,

    fontWeight: '900',
  },

  completeText: {
    color: '#475569',

    fontSize: 13,

    fontWeight: '700',
  },

  completedCompleteText: {
    color: '#16A34A',
  },

  /* ================= STATUS ================= */

  statusBadge: {
    paddingHorizontal: 8,

    paddingVertical: 5,

    borderRadius: 7,

    backgroundColor: '#ECFDF3',
  },

  statusText: {
    color: '#027A48',

    fontSize: 9,

    fontWeight: '900',

    letterSpacing: 0.6,
  },

  overdueBadge: {
    paddingHorizontal: 8,

    paddingVertical: 5,

    borderRadius: 7,

    backgroundColor: '#FEF2F2',
  },

  overdueBadgeText: {
    color: '#DC2626',

    fontSize: 9,

    fontWeight: '900',

    letterSpacing: 0.6,
  },

  /* ================= INTERACTION ================= */

  pressed: {
    opacity: 0.65,
  },

  disabled: {
    opacity: 0.5,
  },
});

export default TaskCard;
