import React, { useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Plus, ReceiptText } from 'lucide-react-native';
import { Chip, Empty, Field, Header, Loading, Screen } from '../../components/ui';
import { useHistory } from '../../components/useHistory';
import { HistoryRow } from '../../components/HistoryRow';
import { ConfirmDelete } from '../../components/ConfirmDelete';
import { deleteTransaction, deleteLoan, deleteRepayment } from '../../database/database';
import { deleteHistoryItem, deletionMessage } from '../../services/historyDeletion';
import { parseDateFilter } from '../../services/dates';
import { HistoryItem } from '../../types';
import { colors as c } from '../../constants/theme';
import { useLanguage } from '../../localization/LanguageProvider';
import { filterHistory, historyKey, HistoryFilter } from '../../services/history';
export default function Transactions(){
 const {t}=useLanguage();const {items,loading,error,refresh}=useHistory();const [selected,setSelected]=useState<HistoryItem|null>(null);const [deleting,setDeleting]=useState(false);const deletingRef=useRef(false);const [deleteError,setDeleteError]=useState('');const [notice,setNotice]=useState('');const [filter,setFilter]=useState<HistoryFilter>('all');const [query,setQuery]=useState('');const [date,setDate]=useState('');
 async function removeSelected(){
  if(!selected||deletingRef.current)return;
  deletingRef.current=true;setDeleting(true);setDeleteError('');setNotice('');
  try{await deleteHistoryItem(selected,{transaction:deleteTransaction,loan:deleteLoan,repayment:deleteRepayment});setSelected(null);setNotice('Deleted. Your balance has been updated.');await refresh();}
  catch(e){setDeleteError(e instanceof Error?e.message:'Could not delete. Try again.');}
  finally{deletingRef.current=false;setDeleting(false);}
 }
 const isoDate=date.trim()?parseDateFilter(date):null;
 const filtered=useMemo(()=>filterHistory(items,filter,isoDate||'',query),[items,filter,isoDate,query]);
 return <Screen><Header title="Transactions" right={<Pressable onPress={()=>router.push('/transaction/add')} accessibilityLabel={t('Add transaction')}><Plus color={c.red} size={26}/></Pressable>}/>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:7,marginBottom:16}}>{([['all','All'],['income','Income'],['expense','Expense'],['loans','Loans']] as const).map(([value,label])=><Chip key={value} label={label} active={filter===value} onPress={()=>setFilter(value)}/>)}</View>
 <Text style={{color:c.muted,fontSize:12,lineHeight:18,marginBottom:14}}>{t("Tap an entry to see details. Tap the bin to delete it.")}</Text>
 <Field label="Search" placeholder="Description, category or person" value={query} onChangeText={setQuery}/><Field label="Date filter (optional)" placeholder="MM/YY or DD/MM/YY" value={date} onChangeText={setDate}/>{!!date.trim()&&!isoDate&&<Text style={{color:c.warning,marginBottom:12}}>{t('Enter a date as MM/YY or DD/MM/YY. Two-digit years mean 2000 to 2099.')}</Text>}
 {!!notice&&<Text accessibilityRole="alert" style={{color:c.green,marginBottom:12}}>{t(notice)}</Text>}
 {loading?<Loading/>:error?<Text style={{color:c.red}}>{t(error)}</Text>:date.trim()&&!isoDate?null:filtered.length?<View style={{backgroundColor:c.card,paddingHorizontal:14,borderRadius:15}}>{filtered.map(item=><HistoryRow key={historyKey(item)} item={item} onDelete={()=>{setDeleteError('');setSelected(item);}}/>)}</View>:<Empty icon={ReceiptText} title="No transactions found" description="Add an entry or change your search."/>}<ConfirmDelete visible={!!selected} title={selected?.type==='loan'&&selected.activity.event_type==='loan'?'Delete this loan?':selected?.type==='loan'?'Delete this payment?':'Delete this entry?'} message={selected?deletionMessage(selected):''} busy={deleting} error={deleteError} onCancel={()=>setSelected(null)} onConfirm={()=>void removeSelected()}/></Screen>;
}
