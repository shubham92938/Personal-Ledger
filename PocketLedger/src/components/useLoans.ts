import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { listPeopleLedger } from '../database/database';
import { Loan, Repayment } from '../types';
export function useLoans() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [payments, setPayments] = useState<Record<number, Repayment[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    try {
      setError('');
      const records = await listPeopleLedger();
      setLoans(records.loans); setPayments(records.payments);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load loans.'); }
    finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  return { loans, payments, loading, error, refresh };
}
