import React from 'react';
import { CheckCircle2, Clock, Wallet } from 'lucide-react';
import { useWallet } from '../../hooks/useWallet.js';
import { formatCurrency } from '../../data/walletConfig.js';
import { TransactionHistory } from './TransactionHistory.jsx';

export function WalletPanel() {
  const {
    balance,
    formattedBalance,
    startingBalance,
    admissionFeeAmount,
    admissionFeePaid,
    transactions,
  } = useWallet();

  return (
    <div className="wallet-panel">
      <div className="wallet-balance-card">
        <div className="wallet-balance-top">
          <div className="wallet-balance-label">
            <Wallet size={16} />
            <span>KL CAMPUS WALLET</span>
          </div>
          <span
            className={`wallet-fee-badge ${
              admissionFeePaid ? 'paid' : 'pending'
            }`}
          >
            {admissionFeePaid ? (
              <>
                <CheckCircle2 size={12} /> Admission Fee Paid
              </>
            ) : (
              <>
                <Clock size={12} /> Fee Due: {formatCurrency(admissionFeeAmount)}
              </>
            )}
          </span>
        </div>

        <div className="wallet-balance-value">{formattedBalance}</div>

        <div className="wallet-stats-grid">
          <div className="wallet-stat">
            <span>Starting Allowance</span>
            <strong>{formatCurrency(startingBalance)}</strong>
          </div>
          <div className="wallet-stat">
            <span>Total Spent</span>
            <strong>
              {formatCurrency(Math.max(0, startingBalance - balance))}
            </strong>
          </div>
          <div className="wallet-stat">
            <span>Admission Fee</span>
            <strong>{formatCurrency(admissionFeeAmount)}</strong>
          </div>
        </div>
      </div>

      <TransactionHistory transactions={transactions} />
    </div>
  );
}

export default WalletPanel;
