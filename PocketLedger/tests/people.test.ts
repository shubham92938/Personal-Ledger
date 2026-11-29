import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { summarizePeople } from '../src/services/people.ts';
import { translate } from '../src/localization/translations.ts';
import { displayDate, parseDate, parseDateFilter } from '../src/services/dates.ts';
import type { Loan, Repayment } from '../src/types/index.ts';
const base:Loan={id:1,person_id:1,person_name:'A',phone:'',direction:'lent',priority:'normal',principal_paise:100000,account_id:1,account_name:'Cash',account_kind:'cash',rate_bps:200,rate_period:'monthly',started_on:'2026-01-01',due_on:null,notes:''};
const payment:Repayment={id:1,loan_id:1,account_id:1,account_name:'Cash',account_kind:'cash',amount_paise:3000,paid_on:'2026-01-31',notes:''};
test('totals include interest and payments in the correct directions, high priority first',()=>{
 const loans=[base,{...base,id:2,direction:'borrowed' as const,priority:'high' as const,rate_bps:0},{...base,id:3,priority:'high' as const,rate_bps:0}];
 const result=summarizePeople(loans,{1:[payment]},'2026-01-31');
 assert.deepEqual(result.totals,{lent:199000,borrowed:100000});
 assert.deepEqual(result.priorityTotals,{lent:100000,borrowed:100000});
 assert.equal(result.entries.filter(x=>x.loan.direction==='lent')[0].loan.id,3);
 const settled=summarizePeople([{...base,rate_bps:0,priority:'high'}],{1:[{...payment,amount_paise:100000}]},'2026-01-31');
 assert.equal(settled.totals.lent,0);assert.equal(settled.priorityTotals.lent,0);
 const invalid=summarizePeople([{...base,started_on:'2027-01-01'}],{},'2026-01-31');assert.equal(invalid.unavailable.lent,true);assert.equal(invalid.entries[0].result,null);assert.equal(invalid.unavailable.borrowed,false);
});
test('dates round-trip without timezone changes, preserve older years and reject invalid dates',()=>{
 assert.equal(displayDate('2026-11-07'),'07/11/26');assert.equal(parseDate('07/11/26'),'2026-11-07');
 assert.equal(displayDate('1999-12-31'),'31/12/1999');assert.equal(parseDate('31/12/1999'),'1999-12-31');
 assert.equal(parseDate('29/02/24'),'2024-02-29');assert.equal(parseDate('29/02/25'),null);assert.equal(parseDate('31/04/26'),null);assert.equal(parseDate('2026-01-01'),null);
 assert.equal(parseDateFilter('02/26'),'2026-02');assert.equal(parseDateFilter('29/02/24'),'2024-02-29');assert.equal(parseDateFilter('13/26'),null);
});

test('Take means borrowed and Give means lent, with sensible balances',async()=>{
 const {directionLabel,directionForLabel,initialLoanBalance,repaymentBalance}=await import('../src/services/loanPresentation.ts');
 assert.equal(directionLabel('borrowed'),'Take');assert.equal(directionLabel('lent'),'Give');
 assert.equal(directionForLabel('Take'),'borrowed');assert.equal(directionForLabel('Give'),'lent');
 assert.equal(initialLoanBalance('borrowed'),'cash');assert.equal(initialLoanBalance('lent'),null);
 assert.equal(repaymentBalance(null,'cash'),'cash');assert.equal(repaymentBalance(null,'online'),'online');
 assert.equal(repaymentBalance('online','cash'),'online');assert.equal(repaymentBalance('cash','online'),'cash');
});

test('Take and Give labels and guidance are translated for Hindi',()=>{
 assert.equal(translate('hi','Take'),'लिया');assert.equal(translate('hi','Give'),'दिया');
 for(const text of ['Take: you received money and will pay it back.','Give: you gave money and will receive it back.','This reduces Cash in Pocket.'])assert.notEqual(translate('hi',text),text);
});
