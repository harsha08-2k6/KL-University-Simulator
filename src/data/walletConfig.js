/**
 * Wallet & fee configuration for the KL University 10-Day Campus Simulator.
 */

export const INITIAL_WALLET_BALANCE = 10000;
export const ADMISSION_FEE_AMOUNT = 5000;
export const CURRENCY_SYMBOL = '₹';

export function formatCurrency(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  return `${CURRENCY_SYMBOL}${safe.toLocaleString('en-IN')}`;
}
