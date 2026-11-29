import { useLanguage } from '../../localization/LanguageProvider';
import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ConfirmDelete } from '../../components/ConfirmDelete';
import { Button, Chip, Field, Header, Loading, Screen } from '../../components/ui';
import { useLedger } from '../../components/useLedger';
import { colors as c } from '../../constants/theme';
import { deleteTransaction, saveTransaction } from '../../database/database';
import { displayDate, parseDate } from '../../services/dates';
import { localToday } from '../../services/interest';
import { parseRupees, formatMoney } from '../../services/money';
import { Account, AccountKind, LedgerTransaction } from '../../types';

export default function TransactionScreen() {const {t}=useLanguage();
  const params = useLocalSearchParams<{kind?: string; id?: string}>();
  const {accounts, transactions, loading, error} = useLedger();
  const existing = transactions.find(t => String(t.id) === params.id);
  if (loading) return <Screen><Header title="Transaction" back/><Loading/></Screen>;
  if (error || (params.id && !existing)) return <Screen><Header title="Transaction" back/><Text style={{color:c.red}}>{t(error || 'Transaction not found.')}</Text></Screen>;
  return <TransactionForm accounts={accounts} existing={existing} initialKind={params.kind}/>;
}
function TransactionForm({accounts, existing, initialKind}: {accounts: Account[]; existing?: LedgerTransaction; initialKind?: string}) {const {t}=useLanguage();
  const [kind, setKind] = useState<'income'|'expense'>(existing?.kind === 'income' || (!existing && initialKind === 'income') ? 'income' : 'expense');
  const [amount, setAmount] = useState(existing ? (existing.amount_paise / 100).toFixed(2) : '');
  const [accountKind, setAccountKind] = useState<AccountKind|null>(accounts.find(a => a.id === existing?.account_id)?.kind ?? null);
  const [description, setDescription] = useState(existing?.description || '');
  const [category, setCategory] = useState(existing?.category || '');
  const now = new Date();
  const [date, setDate] = useState(displayDate(existing?.occurred_at.slice(0,10) || localToday()));
  const [time, setTime] = useState(existing?.occurred_at.slice(11,16) || `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete,setConfirmDelete]=useState(false); const [deleteError,setDeleteError]=useState(''); const deleting=useRef(false);
  function chooseKind(next: AccountKind) { setAccountKind(next); }
  async function save() {
    const value = parseRupees(amount);
    const isoDate = parseDate(date);
    if (value === null || value <= 0 || !accountKind || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !isoDate) {
      setProblem('Enter a positive amount, choose Cash or Online, and enter a valid date and time.'); return;
    }
    setBusy(true);
    try { await saveTransaction({kind, amount_paise:value, account_id:existing?.account_kind === accountKind ? existing.account_id : 0, destination_id:null, occurred_at:`${isoDate}T${time}:00`, description, category}, existing?.id, accountKind); router.back(); }
    catch (e) { setProblem(e instanceof Error ? e.message : 'Unable to save transaction.'); }
    finally { setBusy(false); }
  }
  function remove() { if (!busy) {setDeleteError('');setConfirmDelete(true);} }
  async function confirmRemove() {
    if(!existing || deleting.current || busy)return;
    deleting.current=true;setBusy(true);setDeleteError('');
    try {await deleteTransaction(existing.id);setConfirmDelete(false);router.back();}
    catch(e){setDeleteError(e instanceof Error?e.message:'Could not delete. Try again.');}
    finally{deleting.current=false;setBusy(false);}
  }
  const confirmation=<ConfirmDelete visible={confirmDelete} title="Delete this entry?" message="This will remove the entry and update your balance. A record of the change will be kept." busy={busy} error={deleteError} onCancel={()=>setConfirmDelete(false)} onConfirm={()=>void confirmRemove()}/>;
  if (existing?.kind === 'transfer') return <Screen><Header title="Past Transfer" back/><View style={{backgroundColor:c.card,borderRadius:16,padding:18,gap:12}}><Text style={{color:c.white,fontSize:23,fontWeight:'700'}}>{formatMoney(existing.amount_paise)}</Text><Text style={{color:c.white}}>{t(existing.account_kind === 'cash' ? 'Cash' : 'Online')} → {t(existing.destination_kind === 'cash' ? 'Cash' : 'Online')}</Text><Text style={{color:c.muted,fontSize:13}}>{`${displayDate(existing.occurred_at)} ${existing.occurred_at.slice(11,16)}`}</Text><Text style={{color:c.muted,lineHeight:19}}>{t("Transfers are no longer available. This historical entry is kept so your balances remain correct.")}</Text></View>{!!problem && <Text style={{color:c.red,marginTop:14}}>{t(problem)}</Text>}<Pressable onPress={remove} style={{alignItems:'center',padding:20}}><Text style={{color:c.red,fontWeight:'700'}}>{t("Delete historical transfer")}</Text></Pressable>{confirmation}</Screen>;
  return <Screen><Header title={existing ? 'Edit Transaction' : 'Add Transaction'} back/>
    <View style={{flexDirection:'row',gap:8,marginBottom:20}}>{(['expense','income'] as const).map(k=><View style={{flex:1}} key={k}><Chip label={k === 'income' ? 'Income' : 'Expense'} active={kind === k} onPress={()=>setKind(k)}/></View>)}</View>
    <Field label="Amount (₹)" placeholder="0.00" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} style={{fontSize:24,fontWeight:'700'}}/>
    <Text style={{color:c.white,fontWeight:'700',marginBottom:10}}>{t(kind === 'income' ? 'Add income to' : 'Pay using')}</Text>
    <View style={{flexDirection:'row',gap:8,marginBottom:16}}><View style={{flex:1}}><Chip label="Cash" active={accountKind==='cash'} onPress={()=>chooseKind('cash')}/></View><View style={{flex:1}}><Chip label="Online" active={accountKind==='online'} onPress={()=>chooseKind('online')}/></View></View>
    <Field label="Date (DD/MM/YY)" placeholder="DD/MM/YY" value={date} onChangeText={setDate}/><Text style={{color:c.muted,fontSize:12,lineHeight:18,marginTop:-10,marginBottom:16}}>{t('Two-digit years mean 2000 to 2099. For other years, enter four digits.')}</Text><Field label="Time (24-hour HH:MM)" placeholder="14:30" value={time} onChangeText={setTime}/><Field label="Description (optional)" placeholder="What was this for?" value={description} onChangeText={setDescription} maxLength={160}/><Field label="Category (optional)" placeholder="e.g. Food" value={category} onChangeText={setCategory} maxLength={60}/>
    {!!problem && <Text style={{color:c.red,marginBottom:14}}>{t(problem)}</Text>}
    <Button title={busy ? 'Saving…' : existing ? 'Save Changes' : `Add ${kind === 'income' ? 'Income' : 'Expense'}`} onPress={()=>void save()} disabled={busy}/>
    {existing && <Pressable disabled={busy} onPress={remove} style={{alignItems:'center',padding:18}}><Text style={{color:c.red,fontWeight:'700'}}>{t("Delete transaction")}</Text></Pressable>}
    {confirmation}
  </Screen>;
}
