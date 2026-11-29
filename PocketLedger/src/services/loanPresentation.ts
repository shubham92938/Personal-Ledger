import type { AccountKind, LoanDirection } from '../types';

/** Take means borrowing; Give means lending. Labels describe the initial money movement. */
export function directionLabel(direction: LoanDirection): 'Take' | 'Give' {
  return direction === 'borrowed' ? 'Take' : 'Give';
}
export function directionForLabel(label:'Take'|'Give'):LoanDirection {
  return label==='Take'?'borrowed':'lent';
}
/** Borrowed cash goes into the pocket unless the user chooses online. */
export function initialLoanBalance(direction: LoanDirection): AccountKind | null {
  return direction === 'borrowed' ? 'cash' : null;
}
/** A repayment defaults to the original balance; the user can choose another. */
export function repaymentBalance(selected: AccountKind | null, original: AccountKind): AccountKind {
  return selected ?? original;
}
