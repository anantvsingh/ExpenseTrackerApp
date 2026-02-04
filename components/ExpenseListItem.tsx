import { Expense } from '@/services/api';
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

interface Props {
  expense: Expense;
  isDeleting: boolean;
  onDeletePress: () => void;
}

export function ExpenseListItem({
  expense,
  isDeleting,
  onDeletePress,
}: Props) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.amount}>
          ₹{expense.amount} • {expense.category}
        </Text>
        <Text style={styles.desc}>{expense.description}</Text>
      </View>

      <TouchableOpacity
        onPress={onDeletePress}
        disabled={isDeleting}
        style={styles.deleteBtn}
      >
        {isDeleting ? (
          <ActivityIndicator size="small" color="red" />
        ) : (
          <Text style={styles.deleteText}>Delete</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },
  amount: {
    fontWeight: '600',
  },
  desc: {
    color: '#666',
  },
  deleteBtn: {
    paddingHorizontal: 10,
  },
  deleteText: {
    color: 'red',
  },
});
