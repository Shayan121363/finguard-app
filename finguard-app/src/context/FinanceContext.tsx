import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createDemoBudget,
  createDemoFraudAlerts,
  createDemoGoals,
  createDemoNotifications,
  createDemoTransactions,
} from '../services/demoData';
import { evaluateTransactionViaBackend } from '../services/backendApi';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import type {
  AlertStatus,
  AppNotification,
  Budget,
  FraudAlert,
  SavingsGoal,
  Transaction,
} from '../types/models';
import { getCurrentMonthKey } from '../utils/formatters';
import { useAuth } from './AuthContext';

interface NewTransactionInput {
  type: 'income' | 'expense';
  amount: number;
  category: string;
  merchant: string;
  description?: string;
  transaction_date: string;
}

interface FinanceContextValue {
  transactions: Transaction[];
  budget: Budget | null;
  goals: SavingsGoal[];
  fraudAlerts: FraudAlert[];
  notifications: AppNotification[];
  loading: boolean;
  error: string | null;
  refreshAll: () => Promise<void>;
  addTransaction: (input: NewTransactionInput) => Promise<{ flagged: boolean }>;
  updateTransaction: (id: string, patch: Partial<NewTransactionInput>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  saveBudget: (totalLimit: number, categories: { category: string; limit_amount: number }[]) => Promise<void>;
  addGoal: (input: { title: string; target_amount: number; target_date?: string; category: string }) => Promise<void>;
  contributeToGoal: (goalId: string, amount: number) => Promise<void>;
  updateAlertStatus: (alertId: string, status: AlertStatus) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue>({} as FinanceContextValue);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user, isDemoMode } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      if (isSupabaseConfigured && supabase && !isDemoMode) {
        const [txRes, budRes, goalRes, alertRes, notifRes] = await Promise.all([
          supabase.from('transactions').select('*').order('transaction_date', { ascending: false }),
          supabase
            .from('budgets')
            .select('*, categories:budget_categories(*)')
            .eq('month', getCurrentMonthKey())
            .maybeSingle(),
          supabase.from('savings_goals').select('*').order('created_at', { ascending: false }),
          supabase.from('fraud_alerts').select('*').order('created_at', { ascending: false }),
          supabase.from('notifications').select('*').order('created_at', { ascending: false }),
        ]);

        if (txRes.error) throw txRes.error;
        setTransactions((txRes.data as Transaction[]) || []);
        setBudget((budRes.data as Budget) || null);
        setGoals((goalRes.data as SavingsGoal[]) || []);
        setFraudAlerts((alertRes.data as FraudAlert[]) || []);
        setNotifications((notifRes.data as AppNotification[]) || []);
      } else {
        setTransactions(createDemoTransactions(user.id));
        setBudget(createDemoBudget(user.id));
        setGoals(createDemoGoals(user.id));
        setFraudAlerts(createDemoFraudAlerts(user.id));
        setNotifications(createDemoNotifications(user.id));
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load financial data');
    } finally {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  useEffect(() => {
    if (user) {
      refreshAll();
    } else {
      setTransactions([]);
      setBudget(null);
      setGoals([]);
      setFraudAlerts([]);
      setNotifications([]);
    }
  }, [user, refreshAll]);

  const addTransaction = async (input: NewTransactionInput): Promise<{ flagged: boolean }> => {
    if (!user) return { flagged: false };
    const id = `tx-${Date.now()}`;
    const candidate: Transaction = {
      id,
      user_id: user.id,
      type: input.type,
      amount: Number(input.amount),
      category: input.category,
      merchant: input.merchant,
      description: input.description || '',
      transaction_date: input.transaction_date,
      is_flagged: false,
      created_at: new Date().toISOString(),
    };

    const evaluation = await evaluateTransactionViaBackend(candidate, transactions);
    candidate.is_flagged = evaluation.isFlagged;

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const { data: inserted, error: insErr } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          type: candidate.type,
          amount: candidate.amount,
          category: candidate.category,
          merchant: candidate.merchant,
          description: candidate.description,
          transaction_date: candidate.transaction_date,
          is_flagged: candidate.is_flagged,
        })
        .select()
        .single();
      if (insErr) throw insErr;
      const savedTx = inserted as Transaction;
      setTransactions((prev) => [savedTx, ...prev]);

      if (evaluation.alerts.length > 0) {
        const alertRows = evaluation.alerts.map((a) => ({ ...a, transaction_id: savedTx.id }));
        const { data: insertedAlerts } = await supabase
          .from('fraud_alerts')
          .insert(alertRows)
          .select();
        if (insertedAlerts) {
          setFraudAlerts((prev) => [...(insertedAlerts as FraudAlert[]), ...prev]);
        }
      }
    } else {
      setTransactions((prev) => [candidate, ...prev]);
      if (evaluation.alerts.length > 0) {
        const newAlerts: FraudAlert[] = evaluation.alerts.map((a, idx) => ({
          ...a,
          id: `alert-${Date.now()}-${idx}`,
          created_at: new Date().toISOString(),
        }));
        setFraudAlerts((prev) => [...newAlerts, ...prev]);

        const notif: AppNotification = {
          id: `notif-${Date.now()}`,
          user_id: user.id,
          type: 'fraud',
          title: 'Suspicious Transaction Flagged',
          message: `${candidate.merchant} ($${candidate.amount.toFixed(2)}) triggered ${newAlerts[0].rule_triggered}.`,
          is_read: false,
          reference_id: newAlerts[0].id,
          created_at: new Date().toISOString(),
        };
        setNotifications((prev) => [notif, ...prev]);
      }
    }

    // Budget threshold notification check (>= 80%)
    if (candidate.type === 'expense' && budget) {
      const catBudget = budget.categories.find((c) => c.category === candidate.category);
      if (catBudget) {
        const currMonth = getCurrentMonthKey();
        const spentInCat =
          transactions
            .filter(
              (t) =>
                t.type === 'expense' &&
                t.category === candidate.category &&
                t.transaction_date.slice(0, 7) === currMonth
            )
            .reduce((s, t) => s + t.amount, 0) + candidate.amount;
        const pct = Math.round((spentInCat / catBudget.limit_amount) * 100);
        if (pct >= 80) {
          setNotifications((prev) => [
            {
              id: `notif-bud-${Date.now()}`,
              user_id: user.id,
              type: 'budget',
              title: `${candidate.category} Budget at ${pct}%`,
              message: `You have spent $${spentInCat.toFixed(2)} of your $${catBudget.limit_amount.toFixed(2)} limit.`,
              is_read: false,
              reference_id: budget.id,
              created_at: new Date().toISOString(),
            },
            ...prev,
          ]);
        }
      }
    }

    return { flagged: evaluation.isFlagged };
  };

  const updateTransaction = async (id: string, patch: Partial<NewTransactionInput>) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch, amount: patch.amount ?? t.amount } : t))
    );
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('transactions').update(patch).eq('id', id);
    }
  };

  const deleteTransaction = async (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setFraudAlerts((prev) => prev.filter((a) => a.transaction_id !== id));
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('transactions').delete().eq('id', id);
    }
  };

  const saveBudget = async (
    totalLimit: number,
    categories: { category: string; limit_amount: number }[]
  ) => {
    if (!user) return;
    const month = getCurrentMonthKey();
    const budgetId = budget?.id || `budget-${Date.now()}`;
    const nextBudget: Budget = {
      id: budgetId,
      user_id: user.id,
      month,
      total_limit: totalLimit,
      categories: categories.map((c, i) => ({
        id: `bc-${Date.now()}-${i}`,
        budget_id: budgetId,
        user_id: user.id,
        category: c.category,
        limit_amount: c.limit_amount,
      })),
    };
    setBudget(nextBudget);

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const { data: upserted } = await supabase
        .from('budgets')
        .upsert({ user_id: user.id, month, total_limit: totalLimit }, { onConflict: 'user_id,month' })
        .select()
        .single();
      if (upserted) {
        await supabase.from('budget_categories').delete().eq('budget_id', upserted.id);
        await supabase.from('budget_categories').insert(
          categories.map((c) => ({
            budget_id: upserted.id,
            user_id: user.id,
            category: c.category,
            limit_amount: c.limit_amount,
          }))
        );
      }
    }
  };

  const addGoal = async (input: {
    title: string;
    target_amount: number;
    target_date?: string;
    category: string;
  }) => {
    if (!user) return;
    const newGoal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      user_id: user.id,
      title: input.title,
      target_amount: input.target_amount,
      current_amount: 0,
      target_date: input.target_date || null,
      category: input.category,
      status: 'active',
    };
    setGoals((prev) => [newGoal, ...prev]);
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('savings_goals').insert({
        user_id: user.id,
        title: input.title,
        target_amount: input.target_amount,
        current_amount: 0,
        target_date: input.target_date || null,
        category: input.category,
      });
    }
  };

  const contributeToGoal = async (goalId: string, amount: number) => {
    if (!user || amount <= 0) return;
    let completedTitle: string | null = null;
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const nextAmt = g.current_amount + amount;
        const completed = nextAmt >= g.target_amount;
        if (completed && g.status !== 'completed') completedTitle = g.title;
        return {
          ...g,
          current_amount: nextAmt,
          status: completed ? 'completed' : 'active',
        };
      })
    );

    if (completedTitle) {
      setNotifications((prev) => [
        {
          id: `notif-goal-${Date.now()}`,
          user_id: user.id,
          type: 'goal',
          title: 'Savings Goal Completed!',
          message: `Congratulations! You reached 100% of "${completedTitle}".`,
          is_read: false,
          reference_id: goalId,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const target = goals.find((g) => g.id === goalId);
      if (target) {
        const nextAmt = target.current_amount + amount;
        await supabase
          .from('savings_goals')
          .update({
            current_amount: nextAmt,
            status: nextAmt >= target.target_amount ? 'completed' : 'active',
          })
          .eq('id', goalId);
      }
    }
  };

  const updateAlertStatus = async (alertId: string, status: AlertStatus) => {
    const alert = fraudAlerts.find((a) => a.id === alertId);
    setFraudAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status } : a)));
    if (status === 'dismissed' && alert) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === alert.transaction_id ? { ...t, is_flagged: false } : t))
      );
    }
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('fraud_alerts').update({ status }).eq('id', alertId);
      if (status === 'dismissed' && alert) {
        await supabase.from('transactions').update({ is_flagged: false }).eq('id', alert.transaction_id);
      }
    }
  };

  const markNotificationRead = async (notifId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n)));
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
    }
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        budget,
        goals,
        fraudAlerts,
        notifications,
        loading,
        error,
        refreshAll,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        saveBudget,
        addGoal,
        contributeToGoal,
        updateAlertStatus,
        markNotificationRead,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  return useContext(FinanceContext);
}
