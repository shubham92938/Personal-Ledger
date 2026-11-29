import type { Loan, Repayment } from '../types';
import { calculateLoan } from './interest.ts';
/** Amounts include unpaid interest as of the selected day, not the original loan amounts. */
export function summarizePeople(loans:Loan[],payments:Record<number,Repayment[]>,today:string){
 const totals={lent:0,borrowed:0};const priorityTotals={lent:0,borrowed:0};const unavailable={lent:false,borrowed:false};
 const entries=loans.map(loan=>{
  try {
   const result=calculateLoan(loan,payments[loan.id]||[],today);
   totals[loan.direction]+=result.outstanding;
   if(loan.priority==='high')priorityTotals[loan.direction]+=result.outstanding;
   if(!Number.isSafeInteger(totals[loan.direction])||!Number.isSafeInteger(priorityTotals[loan.direction]))unavailable[loan.direction]=true;
   return {loan,result};
  } catch {unavailable[loan.direction]=true;return {loan,result:null};}
 });
 entries.sort((a,b)=>Number(!!a.result?.settled)-Number(!!b.result?.settled)||Number(b.loan.priority==='high')-Number(a.loan.priority==='high')||b.loan.started_on.localeCompare(a.loan.started_on)||b.loan.id-a.loan.id);
 return {totals,priorityTotals,unavailable,entries};
}
