import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Chip, Field, Header, Screen } from '../../components/ui';
import { colors as c } from '../../constants/theme';
import { createLoan } from '../../database/database';
import { localToday } from '../../services/interest';
import { displayDate, parseDate } from '../../services/dates';
import { directionLabel, initialLoanBalance } from '../../services/loanPresentation';
import { parseInterestBps, parseRupees } from '../../services/money';
import { AccountKind, LoanPriority, RatePeriod } from '../../types';
import { useLanguage } from '../../localization/LanguageProvider';
export default function AddLoan(){
 const {t}=useLanguage();const params=useLocalSearchParams<{direction?:string}>();const direction=params.direction==='lent'?'lent':'borrowed';
 const [name,setName]=useState('');const [amount,setAmount]=useState('');const [balanceKind,setBalanceKind]=useState<AccountKind|null>(()=>initialLoanBalance(direction));const [date,setDate]=useState(displayDate(localToday()));
 const [phone,setPhone]=useState('');const [rate,setRate]=useState('');const [period,setPeriod]=useState<RatePeriod>('monthly');const [due,setDue]=useState('');const [notes,setNotes]=useState('');const [priority,setPriority]=useState<LoanPriority>('normal');const [more,setMore]=useState(false);const [problem,setProblem]=useState('');const [busy,setBusy]=useState(false);const saving=useRef(false);
 async function save(){
  if(saving.current)return;
  const principal=parseRupees(amount),bps=parseInterestBps(rate),started=parseDate(date),dueOn=due.trim()?parseDate(due):null;
  if(!name.trim()){setProblem('Enter the person’s name.');return;}if(principal===null||principal<=0){setProblem('Enter an amount greater than zero.');return;}if(!balanceKind){setProblem('Choose Cash or Online.');return;}
  if(!started||(due.trim()&&!dueOn)){setProblem('Enter a valid date as DD/MM/YY. Two-digit years mean 2000 to 2099.');return;}
  if(bps===null){setProblem('Enter an interest rate from 0 to 100%.');return;}
  saving.current=true;setBusy(true);setProblem('');try{const id=await createLoan({person_name:name,phone,direction,priority,principal_paise:principal,account_id:0,rate_bps:bps,rate_period:period,started_on:started,due_on:dueOn,notes},balanceKind);router.replace({pathname:'/loan/[id]',params:{id:String(id)}});}catch(e){setProblem(e instanceof Error?e.message:'Unable to save loan.');}finally{saving.current=false;setBusy(false);}
 }
 return <Screen><Header title={directionLabel(direction)==='Take'?'Add Take':'Add Give'} back/>
 <View style={{backgroundColor:c.card,borderRadius:14,padding:14,marginBottom:20}}><Text style={{color:c.white,fontWeight:'700',marginBottom:6}}>{t(directionLabel(direction))}</Text><Text style={{color:c.muted,fontSize:12,lineHeight:18}}>{t(direction==='lent'?'You give money now and will take it back later.':'You receive money now and will give it back later.')}</Text></View>
 <Field label="Person name" value={name} onChangeText={setName} placeholder="Enter name" maxLength={60}/><Field label="Amount (₹)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad"/>
 <Text style={{color:c.white,fontWeight:'600',marginBottom:10}}>{t(direction==='lent'?'Money went from':'Money came into')}</Text><View style={{flexDirection:'row',gap:8,marginBottom:20}}><Chip label="Cash" active={balanceKind==='cash'} onPress={()=>setBalanceKind('cash')}/><Chip label="Online" active={balanceKind==='online'} onPress={()=>setBalanceKind('online')}/></View>
 {balanceKind&&<Text style={{color:c.muted,fontSize:12,lineHeight:18,marginTop:-10,marginBottom:18}}>{t(direction==='borrowed'?(balanceKind==='cash'?'This adds the money to Cash in Pocket.':'This adds the money to your Online Balance.'):(balanceKind==='cash'?'This reduces Cash in Pocket.':'This reduces your Online Balance.'))}</Text>}
 <Field label="Date (DD/MM/YY)" value={date} onChangeText={setDate} placeholder="DD/MM/YY"/><Text style={{color:c.muted,fontSize:12,lineHeight:18,marginTop:-10,marginBottom:18}}>{t('Two-digit years mean 2000 to 2099. For other years, enter four digits.')}</Text>
 <Text style={{color:c.white,fontWeight:'600',marginBottom:10}}>{t('Priority')}</Text><View style={{flexDirection:'row',gap:8,marginBottom:18}}><Chip label="Normal" active={priority==='normal'} onPress={()=>setPriority('normal')}/><Chip label="High priority" active={priority==='high'} onPress={()=>setPriority('high')}/></View>
 <Pressable accessibilityRole="button" accessibilityState={{expanded:more}} onPress={()=>setMore(!more)} style={{paddingVertical:12,marginBottom:8}}><Text style={{color:c.blue,fontWeight:'700'}}>{t(more?'Hide optional details':'Add optional details (interest, due date, notes)')}</Text></Pressable>
 {more&&<><Field label="Phone (optional)" value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" maxLength={30}/><Field label="Interest rate % (optional)" value={rate} onChangeText={setRate} placeholder="0" keyboardType="decimal-pad"/>{rate!==''&&parseInterestBps(rate)!==0&&<><Text style={{color:c.white,fontWeight:'600',marginBottom:10}}>{t('Interest period')}</Text><View style={{flexDirection:'row',gap:8,marginBottom:20}}><Chip label="Monthly" active={period==='monthly'} onPress={()=>setPeriod('monthly')}/><Chip label="Yearly" active={period==='yearly'} onPress={()=>setPeriod('yearly')}/></View></>}<Field label="Due date (optional, DD/MM/YY)" value={due} onChangeText={setDue} placeholder="DD/MM/YY"/><Field label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="Add a note" maxLength={250}/></>}
 <Text style={{color:c.muted,fontSize:12,lineHeight:19,marginBottom:18}}>{t('Interest is optional. If added, it is calculated daily. A month is 30 days and a year is 365 days. Payments cover interest first; no interest is charged on interest. Amount, date, direction, balance and interest cannot be changed later. Check them before saving.')}</Text>
 {!!problem&&<Text accessibilityRole="alert" style={{color:c.red,marginBottom:14}}>{t(problem)}</Text>}<Button title={busy?'Saving…':'Save Loan'} disabled={busy} onPress={()=>void save()}/></Screen>;
}
