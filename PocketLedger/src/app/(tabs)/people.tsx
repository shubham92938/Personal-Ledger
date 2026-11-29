import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { UsersRound, ChevronRight } from 'lucide-react-native';
import { Button, Chip, Empty, Header, Loading, Screen } from '../../components/ui';
import { useLoans } from '../../components/useLoans';
import { colors as c } from '../../constants/theme';
import { localToday } from '../../services/interest';
import { summarizePeople } from '../../services/people';
import { displayDate } from '../../services/dates';
import { directionForLabel, directionLabel } from '../../services/loanPresentation';
import { formatMoney } from '../../services/money';
import { LoanDirection } from '../../types';
import { useLanguage } from '../../localization/LanguageProvider';

export default function People() {
 const {t}=useLanguage();const {loans,payments,loading,error}=useLoans();
 const [direction,setDirection]=useState<LoanDirection>('borrowed');const [onlyHigh,setOnlyHigh]=useState(false);
 const summary=!loading&&!error?summarizePeople(loans,payments,localToday()):null;
 const records=summary?.entries.filter(({loan})=>loan.direction===direction&&(!onlyHigh||loan.priority==='high'))||[];
 return <Screen><Header title="People"/>
 {loading?<Loading/>:error?<Text style={{color:c.red}}>{t(error)}</Text>:summary&&<>
  <Text style={{color:c.white,fontWeight:'700',fontSize:17,marginBottom:10}}>{t('Take and Give')}</Text>
  <View style={{flexDirection:'row',gap:10,marginBottom:8}}>{([['Take',c.red],['Give',c.green]] as const).map(([label,color])=>{const kind=directionForLabel(label);return <Pressable accessibilityRole="button" accessibilityLabel={t(label)} key={kind} onPress={()=>setDirection(kind)} style={{flex:1,backgroundColor:c.card,borderColor:direction===kind?color:c.border,borderWidth:1,borderRadius:14,padding:14}}><Text style={{color:c.muted,fontSize:12}}>{t(label)}</Text><Text style={{color,fontSize:19,fontWeight:'800',marginTop:6}}>{summary!.unavailable[kind]?t('Unavailable'):formatMoney(summary!.totals[kind])}</Text><Text style={{color:c.muted,fontSize:11,marginTop:7}}>{t('High priority')}: {summary!.unavailable[kind]?t('Unavailable'):formatMoney(summary!.priorityTotals[kind])}</Text></Pressable>;})}</View>
  <Text style={{color:c.muted,fontSize:12,lineHeight:18,marginBottom:18}}>{t('Take shows what you owe. Give shows what others owe you. Totals include unpaid interest as of today.')}</Text>
  {(summary.unavailable.lent||summary.unavailable.borrowed)&&<Text style={{color:c.warning,marginBottom:12}}>{t('Cannot calculate totals. Please check your loan details.')}</Text>}
  <View style={{flexDirection:'row',gap:8,marginBottom:12}}><View style={{flex:1}}><Chip label="Take" active={direction===directionForLabel('Take')} onPress={()=>setDirection(directionForLabel('Take'))}/></View><View style={{flex:1}}><Chip label="Give" active={direction===directionForLabel('Give')} onPress={()=>setDirection(directionForLabel('Give'))}/></View></View>
  <Text style={{color:c.muted,fontSize:12,lineHeight:18,marginBottom:12}}>{t('Take and Give now describe the original money movement. Existing records stay unchanged; check that older entries are in the right section.')}</Text>
  <Text style={{color:c.muted,fontSize:12,lineHeight:18,marginBottom:12}}>{t(direction==='borrowed'?'Take: you received money and will pay it back.':'Give: you gave money and will receive it back.')}</Text>
  <View style={{flexDirection:'row',gap:8,marginBottom:14}}><Chip label="All" active={!onlyHigh} onPress={()=>setOnlyHigh(false)}/><Chip label="High priority" active={onlyHigh} onPress={()=>setOnlyHigh(true)}/></View>
  {records.length?records.map(({loan,result})=><Pressable accessibilityRole="button" key={loan.id} onPress={()=>router.push({pathname:'/loan/[id]',params:{id:String(loan.id)}})} style={{backgroundColor:c.card,borderRadius:16,padding:16,marginBottom:10,flexDirection:'row',alignItems:'center',gap:13}}><View style={{backgroundColor:c.blue,width:43,height:43,borderRadius:22,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'700',fontSize:19,color:c.white}}>{loan.person_name.charAt(0).toUpperCase()}</Text></View><View style={{flex:1}}><Text style={{color:c.white,fontWeight:'700',fontSize:15}}>{loan.person_name}</Text><Text style={{color:c.muted,fontSize:12,marginTop:5}}>{t(!result?'Check loan details':result.settled?'Settled':loan.direction==='borrowed'?'Left to pay':'Left to receive')}{loan.due_on?` · ${t('Due')} ${displayDate(loan.due_on)}`:''}</Text>{loan.priority==='high'&&<Text style={{color:c.warning,fontSize:12,marginTop:5,fontWeight:'700'}}>{t('High priority')}</Text>}</View><Text style={{color:loan.direction==='lent'?c.green:c.red,fontWeight:'700'}}>{result?formatMoney(result.outstanding):t('Unavailable')}</Text><ChevronRight color={c.muted} size={17}/></Pressable>):<Empty icon={UsersRound} title={onlyHigh?'No high priority loans':'No loans yet'} description={onlyHigh?'Open a loan to mark it as high priority.':direction==='borrowed'?'Money you took will appear here.':'Money you gave will appear here.'}/>}
  <View style={{height:20}}/><Button title={directionLabel(direction)==='Take'?'+  Add Take':'+  Add Give'} onPress={()=>router.push({pathname:'/loan/add',params:{direction}})}/>
  <Text style={{color:c.muted,fontSize:12,lineHeight:19,marginTop:18}}>{t('Loans and payments change your balance. You can see them in Transactions, separate from income and expenses.')}</Text>
 </>}
 </Screen>;
}
