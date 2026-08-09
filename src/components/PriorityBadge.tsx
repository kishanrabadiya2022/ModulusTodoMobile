import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { TaskPriority } from '../types/task';

interface PriorityBadgeProps {
  priority: TaskPriority;
}

type PriorityConfig = {
  label: string;
  textColor: string;
  backgroundColor: string;
  dotColor: string;
};

const PRIORITY_CONFIG: Record<TaskPriority, PriorityConfig> = {
  high: {
    label: 'High',
    textColor: '#B42318',
    backgroundColor: '#FEF3F2',
    dotColor: '#F04438',
  },

  medium: {
    label: 'Medium',
    textColor: '#B54708',
    backgroundColor: '#FFFAEB',
    dotColor: '#F79009',
  },

  low: {
    label: 'Low',
    textColor: '#027A48',
    backgroundColor: '#ECFDF3',
    dotColor: '#12B76A',
  },
};

const PriorityBadge = ({ priority }: PriorityBadgeProps) => {
  const config = PRIORITY_CONFIG[priority];

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${config.label} priority`}
      style={[
        styles.badge,
        {
          backgroundColor: config.backgroundColor,
        },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor: config.dotColor,
          },
        ]}
      />

      <Text
        style={[
          styles.label,
          {
            color: config.textColor,
          },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',

    minHeight: 26,
    paddingHorizontal: 9,
    paddingVertical: 5,

    borderRadius: 8,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,

    marginRight: 6,
  },

  label: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15,
    letterSpacing: 0.1,
  },
});

export default PriorityBadge;
