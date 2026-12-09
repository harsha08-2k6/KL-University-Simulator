import { useMemo } from 'react';
import { useWalletStore } from '../store/walletStore.js';
import {
  ADMISSION_FEE_AMOUNT,
  formatCurrency,
} from '../data/walletConfig.js';

export function useWallet() {
  const balance = useWalletStore((s) => s.balance);
  const startingBalance = useWalletStore((s) => s.startingBalance);
  const transactions = useWalletStore((s) => s.transactions);

  const initWallet = useWalletStore((s) => s.initWallet);
  const payAdmissionFee = useWalletStore((s) => s.payAdmissionFee);
  const debitWallet = useWalletStore((s) => s.debitWallet);
  const creditWallet = useWalletStore((s) => s.creditWallet);
  const resetWallet = useWalletStore((s) => s.resetWallet);

  const admissionFeePaid = useMemo(
    () =>
      transactions.some(
        (tx) => tx.txKey === 'admission_fee' && tx.status === 'COMPLETED'
      ),
    [transactions]
  );

  const formattedBalance = useMemo(() => formatCurrency(balance), [balance]);

  return {
    balance,
    formattedBalance,
    startingBalance,
    admissionFeeAmount: ADMISSION_FEE_AMOUNT,
    admissionFeePaid,
    transactions,
    initWallet,
    payAdmissionFee,
    debitWallet,
    creditWallet,
    resetWallet,
  };
}
