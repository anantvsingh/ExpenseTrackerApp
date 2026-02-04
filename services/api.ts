// src/services/expenseApi.ts

export interface Expense {
  id: number;
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
  created_at: string;
}

/**
 * Change this via env or config later
 * Example with Expo:
 *   process.env.EXPO_PUBLIC_API_URL
 */
const BASE_URL = 'http://10.0.2.2:3000';

/**
 * Generic fetch with timeout + JSON parsing
 */
async function fetchWithTimeout<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 10_000
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const json = await response.json();

    if (!response.ok) {
      throw new Error(json?.error || 'Something went wrong');
    }

    return json.data as T;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw new Error(error.message || 'Network error');
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Add a new expense (AI-parsed)
 */
export async function addExpense(input: string): Promise<Expense> {
  if (!input || !input.trim()) {
    throw new Error('Expense input is required');
  }

  return fetchWithTimeout<Expense>(`${BASE_URL}/api/expenses`, {
    method: 'POST',
    body: JSON.stringify({ input }),
  });
}

/**
 * Get all expenses (newest first)
 */
export async function getExpenses(): Promise<Expense[]> {
  return fetchWithTimeout<Expense[]>(`${BASE_URL}/api/expenses`, {
    method: 'GET',
  });
}

/**
 * Delete expense by ID
 */
export async function deleteExpense(id: number): Promise<void> {
  if (!id) {
    throw new Error('Expense ID is required');
  }

  await fetchWithTimeout<void>(`${BASE_URL}/api/expenses/${id}`, {
    method: 'DELETE',
  });
}
