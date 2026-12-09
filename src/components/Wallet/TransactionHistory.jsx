import React from 'react';
import { ArrowDownLeft, ArrowUpRight, History } from 'lucide-react';
import { formatCurrency } from '../../data/walletConfig.js';

export function TransactionHistory({ transactions = [] }) {
  return (
    <div className="tx-history">
      <div className="tx-history-header">
        <History size={14} />
        <span>Transaction History ({transactions.length})</span>
      </div>

      {transactions.length === 0 ? (
        <div className="tx-empty">No wallet transactions recorded yet.</div>
      ) : (
        <div className="tx-list">
          {transactions.map((tx) => {
            const isCredit = tx.type === 'CREDIT';
            return (
              <div key={tx.id} className="tx-item">
                <div className={`tx-icon ${isCredit ? 'credit' : 'debit'}`}>
                  {isCredit ? (
                    <ArrowDownLeft size={16} />
                  ) : (
                    <ArrowUpRight size={16} />
                  )}
                </div>

                <div className="tx-info">
                  <div className="tx-desc">{tx.description}</div>
                  <div className="tx-meta">
                    <span>{tx.date || `Day ${tx.day || 1}`}</span>
                    <span className="tx-status">{tx.status || 'COMPLETED'}</span>
                  </div>
                </div>

                <div className="tx-right">
                  <div className={`tx-amount ${isCredit ? 'credit' : 'debit'}`}>
                    {isCredit ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </div>
                  <div className="tx-balance-after">
                    Bal: {formatCurrency(tx.updatedBalance)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TransactionHistory;
