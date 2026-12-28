import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const budget=js.slice(js.indexOf('/* ================= BUDGET'),js.indexOf('/* ================= CALENDAR'));
function mount(saved={}){
  const store=structuredClone(saved),elements=new Map();
  const get=id=>{if(!elements.has(id))elements.set(id,{value:'',textContent:'',innerHTML:'',style:{},classList:{add(){},toggle(){}},setAttribute(){},showModal(){this.open=true;},close(){this.open=false;}});return elements.get(id);};
  const ctx=vm.createContext({window:{},document:{getElementById:get},navigator:{},alert:()=>{throw Error('Unexpected alert');},I:{},catIcon:{},svg:()=>'',
    DB:{get:(k,d)=>structuredClone(store[k]??d),set:(k,v)=>store[k]=structuredClone(v)},
    pad:n=>String(n).padStart(2,'0'),curMonth:()=> '2026-10',todayStr:()=> '2026-10-07',esc:s=>s||''});
  vm.runInContext(fs.readFileSync(new URL('../packs.js',import.meta.url),'utf8'),ctx);
  vm.runInContext('const NT=n=>window.formatMoney(n,walletCurrency);',ctx);
  vm.runInContext(budget,ctx);
  ctx.renderBudget();
  return {ctx,get,store};
}
test('legacy TWD entries and budgets remain intact while regional budgets and charts stay separate',()=>{
  const original=[{id:1,date:'2026-10-07',amt:320,cat:'抽卡禮包'},{id:2,date:'2026-10-07',amt:4.9,currency:'MYR',cat:'抽卡禮包'}];
  const {ctx,get,store}=mount({expenses:original,budgets:{'2026-10':{amount:3000,threshold:80}}});
  assert.equal(get('spentText').textContent,'NT$320');
  assert.equal(ctx.expenseMonthsData().at(-1).amount,320);
  ctx.setWalletCurrency('MYR');
  assert.equal(get('spentText').textContent,'RM4.9');
  assert.equal(get('budgetInput').value,'');
  assert.equal(ctx.expenseMonthsData().at(-1).amount,4.9);
  assert.equal(get('chartAverage').textContent,'RM0.82');
  get('budgetInput').value='99.9';get('thresholdInput').value='75';ctx.saveBudget();
  assert.equal(store.budgets['MYR:2026-10'].amount,99.9);
  assert.equal(store.budgets['2026-10'].amount,3000);
  assert.deepEqual(store.expenses,original);
  ctx.setWalletCurrency('TWD');
  assert.equal(get('budgetInput').value,3000);
});
test('new entries keep currency and decimals through editing and reload, and switching clears an unfinished amount',()=>{
  const {ctx,get,store}=mount();
  ctx.setWalletCurrency('MYR');
  get('expAmt').value='8.7';get('expCat').value='抽卡禮包';get('expDate').value='2026-10-07';ctx.addExpense();
  assert.equal(store.expenses[0].currency,'MYR');assert.equal(store.expenses[0].amt,8.7);
  ctx.openExpenseEditor(store.expenses[0].id);
  assert.equal(get('editExpAmtLabel').textContent,'金額（RM）');
  get('editExpAmt').value='9.9';ctx.saveExpenseEdit();
  assert.equal(store.expenses[0].currency,'MYR');assert.equal(store.expenses[0].amt,9.9);
  const reload=mount(store);assert.equal(reload.get('spentText').textContent,'RM9.9');
  get('expAmt').value='150';ctx.setWalletCurrency('HKD');
  assert.equal(get('expAmt').value,'');assert.equal(get('spentText').textContent,'HK$0');
});
test('duplicating an expense fills the form safely, isolates currencies, and builds deduplicated recent templates',()=>{
  const seed=[
    {id:1,date:'2026-09-20',amt:170,currency:'TWD',cat:'月卡/週卡',note:'月卡'},
    {id:2,date:'2026-10-05',amt:330,currency:'TWD',cat:'抽卡禮包',note:'二階禮包'},
    {id:3,date:'2026-10-06',amt:330,currency:'TWD',cat:'抽卡禮包',note:'二階禮包'},
    {id:4,date:'2026-10-04',amt:4.9,currency:'MYR',cat:'抽卡禮包',note:'MYR包'},
  ];
  const {ctx,get,store}=mount({expenses:seed});
  assert.equal(get('recentCopyWrap').hidden,false);
  assert.deepEqual(Array.from(ctx.recentExpenseTemplates(),e=>e.id),[3,1]);
  assert.match(get('expList').innerHTML,/duplicateExpense\(3\)/);

  // Copying from an earlier month fills today's date when form date is empty, and saves a distinct new record.
  ctx.duplicateExpense(1);
  assert.equal(get('expAmt').value,170);
  assert.equal(get('expCat').value,'月卡/週卡');
  assert.equal(get('expNote').value,'月卡');
  assert.equal(get('expDate').value,'2026-10-07');
  assert.equal(get('expCopyNotice').hidden,false);
  ctx.addExpense();
  assert.equal(store.expenses.length,5);
  assert.notEqual(store.expenses[0].id,1);
  assert.equal(store.expenses[0].amt,170);
  assert.equal(store.expenses[0].cat,'月卡/週卡');
  assert.equal(store.expenses[0].note,'月卡');
  assert.equal(store.expenses[0].date,'2026-10-07');
  assert.equal(get('expCopyNotice').hidden,true);

  // Keeping a chosen backfill date lets users copy repeatedly onto that same date.
  get('expDate').value='2026-10-02';
  ctx.duplicateExpense(3);
  assert.equal(get('expDate').value,'2026-10-02');
  assert.equal(get('expAmt').value,330);

  // Switching currency clears copied draft/notice and isolates recent templates to the selected currency.
  ctx.setWalletCurrency('MYR');
  assert.equal(get('expAmt').value,'');
  assert.equal(get('expNote').value,'');
  assert.equal(get('expCopyNotice').hidden,true);
  assert.deepEqual(Array.from(ctx.recentExpenseTemplates(),e=>e.id),[4]);
  ctx.setWalletCurrency('HKD');
  assert.equal(get('recentCopyWrap').hidden,true);
});
