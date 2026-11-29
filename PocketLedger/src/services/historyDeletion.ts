import type { HistoryItem } from '../types';

/** Pick the underlying record: history rows are views, not extra transactions. */
export function deletionTarget(item:HistoryItem):{kind:'transaction'|'loan'|'repayment';id:number}{
 if(item.type==='transaction') return {kind:'transaction',id:item.transaction.id};
 return {kind:item.activity.event_type,id:item.activity.event_type==='loan'?item.activity.loan_id:item.activity.id};
}
export function deletionMessage(item:HistoryItem):string {
 if(item.type==='transaction')return 'This will remove the entry and update your balance. A record of the change will be kept.';
 if(item.activity.event_type==='loan')return 'This will delete the whole loan and all its payments from your history. Their effect on your balance will be reversed. A record of the change will be kept.';
 return 'This will delete this payment and update your balance and the amount left. A record of the change will be kept.';
}
export async function deleteHistoryItem(item:HistoryItem, operations:{transaction:(id:number)=>Promise<void>;loan:(id:number)=>Promise<void>;repayment:(id:number)=>Promise<void>}):Promise<void>{
 const target=deletionTarget(item);await operations[target.kind](target.id);
}
