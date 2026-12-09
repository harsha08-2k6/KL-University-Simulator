import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  INITIAL_WALLET_BALANCE,
  ADMISSION_FEE_AMOUNT,
} from '../data/walletConfig.js';

export const WALLET_STORAGE_KEY = 'klu_wallet_v1';

function syncSave() {
  import('./saveSystem.js')
    .then((m) => m.saveAllProgress?.())
    .catch(() => {});
}

function getInitialState() {
  return {
    balance: INITIAL_WALLET_BALANCE,
    startingBalance: INITIAL_WALLET_BALANCE,
    transactions: [
      {
        id: 'tx_initial_allowance',
        description: 'Initial Student Allowance',
        amount: INITIAL_WALLET_BALANCE,
        type: 'CREDIT',
        date: 'Day 1 - Academic Year 2026',
        day: 1,
        previousBalance: 0,
        updatedBalance: INITIAL_WALLET_BALANCE,
        status: 'COMPLETED',
        txKey: 'initial_allowance',
      },
    ],
  };
}

export const useWalletStore = create(
  persist(
    (set, get) => ({
      ...getInitialState(),

      initWallet: () => {
        const { transactions } = get();
        if (!Array.isArray(transactions) || transactions.length === 0) {
          set(getInitialState());
          syncSave();
        }
      },

      payAdmissionFee: (day = 1) => {
        const state = get();
        const existing = state.transactions.find(
          (tx) => tx.txKey === 'admission_fee' && tx.status === 'COMPLETED'
        );
        if (existing) {
          return {
            ok: false,
            reason: 'ALREADY_PAID',
            shortfall: 0,
            transaction: existing,
          };
        }

        if (state.balance < ADMISSION_FEE_AMOUNT) {
          return {
            ok: false,
            reason: 'INSUFFICIENT_BALANCE',
            shortfall: ADMISSION_FEE_AMOUNT - state.balance,
            transaction: null,
          };
        }

        const previousBalance = state.balance;
        const updatedBalance = previousBalance - ADMISSION_FEE_AMOUNT;
        const transaction = {
          id: `tx_admission_${Date.now()}`,
          description: 'B.Tech CSE Admission & Tuition Fee (Semester 1)',
          amount: ADMISSION_FEE_AMOUNT,
          type: 'DEBIT',
          date: `Day ${day} - Academic Year 2026`,
          day,
          previousBalance,
          updatedBalance,
          status: 'COMPLETED',
          txKey: 'admission_fee',
        };

        set({
          balance: updatedBalance,
          transactions: [transaction, ...state.transactions],
        });
        syncSave();

        return {
          ok: true,
          reason: null,
          shortfall: 0,
          transaction,
        };
      },

      debitWallet: ({
        description = 'Campus Purchase',
        amount = 0,
        day = 1,
        txKey = null,
      } = {}) => {
        const state = get();
        const debitAmount = Number(amount);
        if (!Number.isFinite(debitAmount) || debitAmount <= 0) {
          return { ok: false, reason: 'INVALID_AMOUNT', shortfall: 0, transaction: null };
        }

        if (txKey) {
          const dup = state.transactions.find(
            (tx) => tx.txKey === txKey && tx.status === 'COMPLETED'
          );
          if (dup) {
            return { ok: false, reason: 'DUPLICATE_TX', shortfall: 0, transaction: dup };
          }
        }

        if (state.balance < debitAmount) {
          return {
            ok: false,
            reason: 'INSUFFICIENT_BALANCE',
            shortfall: debitAmount - state.balance,
            transaction: null,
          };
        }

        const previousBalance = state.balance;
        const updatedBalance = previousBalance - debitAmount;
        const transaction = {
          id: `tx_debit_${Date.now()}`,
          description,
          amount: debitAmount,
          type: 'DEBIT',
          date: `Day ${day} - Academic Year 2026`,
          day,
          previousBalance,
          updatedBalance,
          status: 'COMPLETED',
          txKey,
        };

        set({
          balance: updatedBalance,
          transactions: [transaction, ...state.transactions],
        });
        syncSave();

        return { ok: true, reason: null, shortfall: 0, transaction };
      },

      creditWallet: ({
        description = 'Wallet Credit',
        amount = 0,
        day = 1,
        txKey = null,
      } = {}) => {
        const state = get();
        const creditAmount = Number(amount);
        if (!Number.isFinite(creditAmount) || creditAmount <= 0) {
          return { ok: false, reason: 'INVALID_AMOUNT', transaction: null };
        }

        if (txKey) {
          const dup = state.transactions.find(
            (tx) => tx.txKey === txKey && tx.status === 'COMPLETED'
          );
          if (dup) {
            return { ok: false, reason: 'DUPLICATE_TX', transaction: dup };
          }
        }

        const previousBalance = state.balance;
        const updatedBalance = previousBalance + creditAmount;
        const transaction = {
          id: `tx_credit_${Date.now()}`,
          description,
          amount: creditAmount,
          type: 'CREDIT',
          date: `Day ${day} - Academic Year 2026`,
          day,
          previousBalance,
          updatedBalance,
          status: 'COMPLETED',
          txKey,
        };

        set({
          balance: updatedBalance,
          transactions: [transaction, ...state.transactions],
        });
        syncSave();

        return { ok: true, reason: null, transaction };
      },

      resetWallet: () => {
        set(getInitialState());
        syncSave();
      },
    }),
    {
      name: WALLET_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        balance: state.balance,
        startingBalance: state.startingBalance,
        transactions: state.transactions,
      }),
    }
  )
);
