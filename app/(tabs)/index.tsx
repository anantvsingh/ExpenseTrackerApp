import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';

import { addExpense, getExpenses, deleteExpense, Expense } from '@/services/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '@/components/Header';



const CATEGORY_EMOJI: Record<string, string> = {
  'Food & Dining': '🍔',
  Transport: '🚗',
  Shopping: '🛒',
  Entertainment: '📺',
  'Bills & Utilities': '📄',
  Health: '💊',
  Travel: '✈️',
  Other: '📦',
};

const timeAgo = (date: string) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  const intervals: Record<string, number> = {
    year: 31536000,
    month: 2592000,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const key in intervals) {
    const value = Math.floor(seconds / intervals[key]);
    if (value >= 1) return `${value} ${key}${value > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
};

const AiExpenseTrackerScreen: React.FC = () => {
  const [input, setInput] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [successExpense, setSuccessExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setRefreshing(true);
      const data = await getExpenses();
      setExpenses(data);
    } catch {
      Alert.alert('Error', 'Failed to load expenses');
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddExpense = async () => {
    if (!input.trim()) return;

    try {
      setLoading(true);
      const expense = await addExpense(input);

      setSuccessExpense(expense);
      setInput('');
      loadExpenses();

      setTimeout(() => setSuccessExpense(null), 3000);
    } catch (error: any) {
      Alert.alert(
        'Could not parse expense',
        error?.message || 'Please try again'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Delete this expense?',
      'This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const previous = [...expenses];

            try {
              setDeletingId(id);
              setExpenses(prev => prev.filter(e => e.id !== id));

              await deleteExpense(id);
            } catch (error: any) {
              setExpenses(previous);

              Alert.alert(
                'Delete failed',
                error?.message || 'Unable to delete expense'
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Expense }) => {
    const emoji = CATEGORY_EMOJI[item.category] || CATEGORY_EMOJI.Other;

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.category}>
            {emoji} {item.category}
          </Text>

          <View style={styles.rightRow}>
            <Text style={styles.amount}>₹{item.amount}</Text>

            <TouchableOpacity
              onPress={() => handleDelete(item.id)}
              disabled={deletingId === item.id}
            >
              {deletingId === item.id ? (
                <ActivityIndicator size="small" />
              ) : (
                <Text style={styles.delete}>🗑️</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="AI Expense Tracker" subtitle={"Add expenses in plain English"}/>
      <View style={styles.inputRow}>
        <TextInput
          placeholder="e.g., Spent 500 on groceries at BigBazaar"
          value={input}
          onChangeText={setInput}
          style={styles.input}
        />
        <TouchableOpacity
          style={[styles.addButton, (!input || loading) && styles.disabled]}
          disabled={!input || loading}
          onPress={handleAddExpense}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.addText}>Add</Text>
          )}
        </TouchableOpacity>
      </View>
      {successExpense && (
        <View style={styles.successCard}>
          <Text style={styles.successTitle}>Expense Added ✅</Text>
          <Text>₹{successExpense.amount}</Text>
          <Text>{successExpense.category}</Text>
          <Text>{successExpense.description}</Text>
          {successExpense.merchant && (
            <Text>Merchant: {successExpense.merchant}</Text>
          )}
        </View>
      )}
      <FlatList
        data={expenses}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadExpenses} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            No expenses yet. Add your first one!
          </Text>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff'
  },

  inputRow: {
    flexDirection: 'row',
    marginBottom: 12
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginRight: 8
  },
  addButton: {
    backgroundColor: '#000',
    paddingHorizontal: 18,
    borderRadius: 10,
    justifyContent: 'center'
  },
  disabled: {
    opacity: 0.5
  },
  addText: {
    color: '#fff',
    fontWeight: '600'
  },
  successCard: {
    backgroundColor: '#E6F9EE',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12
  },
  successTitle: {
    fontWeight: '700',
    marginBottom: 4
  },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  category: {
    fontWeight: '600'
  },
  amount: {
    fontWeight: '700',
    marginRight: 8
  },
  delete: {
    fontSize: 16
  },
  description: {
    color: '#666',
    marginTop: 4
  },
  time: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 2
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: '#888'
  }
});

export default AiExpenseTrackerScreen;
