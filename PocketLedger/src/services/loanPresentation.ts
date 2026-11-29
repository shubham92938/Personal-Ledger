import type { AccountKind, LoanDirection } from '../types';

/** Take is money to receive back; Give is money to return. */
export function directionLabel(direction: LoanDirection): 'Take' | 'Give' {
  return direction === 'lent' ? 'Take' : 'Give';
}
/** Borrowed cash goes into the pocket unless the user chooses online. */
export function initialLoanBalance(direction: LoanDirection): AccountKind | null {
  return direction === 'borrowed' ? 'cash' : null;
}
/** A repayment defaults to the original balance; the user can choose another. */
export function repaymentBalance(selected: AccountKind | null, original: AccountKind): AccountKind {
  return selected ?? original;
}
