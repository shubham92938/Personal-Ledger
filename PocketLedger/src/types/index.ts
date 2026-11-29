export type AccountKind = 'cash' | 'online';
export type TransactionKind = 'income' | 'expense' | 'transfer';
export type Account = { id: number; name: string; kind: AccountKind; opening_paise: number; balance_paise: number };
export type LedgerTransaction = { id: number; kind: TransactionKind; amount_paise: number; account_id: number; destination_id: number | null; occurred_at: string; description: string; category: string; account_name: string; account_kind: AccountKind; destination_name: string | null; destination_kind: AccountKind | null };
export type TransactionInput = { kind: TransactionKind; amount_paise: number; account_id: number; destination_id: number | null; occurred_at: string; description: string; category: string };
export type LoanDirection = 'borrowed' | 'lent';
export type LoanPriority = 'normal' | 'high';
export type RatePeriod = 'monthly' | 'yearly';
export type Loan = { id: number; person_id: number; person_name: string; phone: string; direction: LoanDirection; priority: LoanPriority; principal_paise: number; account_id: number; account_name: string; account_kind: AccountKind; rate_bps: number; rate_period: RatePeriod; started_on: string; due_on: string | null; notes: string };
export type Repayment = { id: number; loan_id: number; account_id: number; account_name: string; account_kind: AccountKind; amount_paise: number; paid_on: string; notes: string };
export type LoanInput = { person_name: string; phone: string; direction: LoanDirection; priority?: LoanPriority; principal_paise: number; account_id: number; rate_bps: number; rate_period: RatePeriod; started_on: string; due_on: string | null; notes: string };
/** A loan cash movement projected from existing records, not a second transaction. */
export type LoanActivity = { event_type: 'loan' | 'repayment'; id: number; loan_id: number; direction: LoanDirection; person_name: string; amount_paise: number; occurred_at: string; account_kind: AccountKind; notes: string };
export type HistoryItem = {type: 'transaction'; transaction: LedgerTransaction} | {type: 'loan'; activity: LoanActivity};
