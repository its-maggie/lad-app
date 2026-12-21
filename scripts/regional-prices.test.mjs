import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

function load(){
  const ctx=vm.createContext({window:{}});
  for(const file of ['regional-prices.js','packs.js'])vm.runInContext(fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8'),ctx);
  return ctx.window;
}
test('subscription costs use each region’s pass price and exclude gifted crystals',()=>{
  const w=load();
  for(const [currency,prices,pulls] of [['TWD',[150,220],[20,7]],['HKD',[38,58],[20,7]],['MYR',[22.9,34.9],[20,7]]]){
    const costs=w.getSubscriptionCosts(currency);
    assert.deepEqual(Array.from(costs,pack=>pack.price),prices);
    costs.forEach((pack,i)=>{
      assert.equal(pack.perPull,prices[i]/pulls[i]);
      assert.equal(pack.priceStatus,'confirmed');
      if(currency!=='TWD')assert.match(pack.priceSource,/月卡&週卡/);
    });
  }
  assert.equal(w.formatMoney(w.getSubscriptionCosts('HKD')[0].perPull,'HKD'),'HK$1.9');
  assert.equal(w.formatMoney(w.getSubscriptionCosts('MYR')[0].perPull,'MYR'),'RM1.15');
});
test('missing or conflicting subscription prices stay unknown without borrowing a local price',()=>{
  const w=load();
  w.REGIONAL_SUBSCRIPTION_PRICES=w.REGIONAL_SUBSCRIPTION_PRICES.filter(row=>!(row.tier==='週卡'&&row.currency==='MYR'));
  assert.equal(w.getSubscriptionCosts('MYR')[1].price,null);
  assert.equal(w.getSubscriptionCosts('MYR')[1].perPull,null);
  w.REGIONAL_SUBSCRIPTION_PRICES.push({tier:'月卡',currency:'HKD',price:39,source:'conflict'});
  assert.equal(w.getSubscriptionCosts('HKD')[0].price,null);
  assert.equal(w.getSubscriptionCosts('HKD')[0].priceStatus,'missing');
  assert.ok(w.getSubscriptionCosts('USD').every(pack=>pack.price===null));
});
test('regional screenshot prices stay confirmed when other pools reference them',()=>{
  const w=load();
  for(const [pool,code,prices] of [
    ['混池','HKD',[5,8,38,78,98,168,218,428]],
    ['混池','MYR',[1.9,4.9,22.9,49.9,59.9,99.9,124.9,249.9]],
    ['生日復刻池','HKD',[8,38,68,98,218]],
    ['生日復刻池','MYR',[4.9,22.9,39.9,59.9,124.9]],
    ['月卡復刻池','HKD',[8,38,68,98,218]],
    ['月卡復刻池','MYR',[4.9,22.9,39.9,59.9,124.9]],
    ['生日池','HKD',[5,8,38,68,98,218,368]],
    ['生日池','MYR',[1.9,4.9,22.9,39.9,59.9,124.9,229.9]]
  ]){
    const tiers=w.getPackTiers(pool,code);
    assert.deepEqual(Array.from(tiers,t=>t.price),prices);
    assert.ok(tiers.every(t=>t.priceStatus==='confirmed'&&t.priceSource.startsWith('references/prices/')));
  }
  assert.equal(w.getPackTiers('復刻池','TWD').at(-1).cumCost,9870);
  assert.equal(w.getPackTiers('復刻池','HKD').at(-1).cumCost,2588);
  assert.equal(w.getPackTiers('復刻池','MYR').at(-1).cumCost,1496.4);
  assert.equal(w.getPackTiers('生日池','HKD').at(-1).cumCost,3033);
  assert.equal(w.getPackTiers('生日池','MYR').at(-1).cumCost,1767.6);
  assert.equal(w.getPackTiers('生日池','MYR').at(-1).per,null);
});
test('rerun pool structures differ by the 590 tier and mixed-rerun references follow regular mixed pools',()=>{
  const w=load();
  const monthly=w.getPackTiers('生日復刻池','TWD');
  const mixed=w.getPackTiers('混池復刻池','TWD');
  assert.deepEqual(Array.from(monthly,t=>[t.price,t.qty,t.packPulls]),[[30,1,2],[150,1,6],[320,1,10],[390,3,12],[820,10,20]]);
  assert.deepEqual(Array.from(mixed,t=>[t.price,t.qty,t.packPulls]),[[30,1,2],[150,1,6],[320,1,10],[390,3,12],[590,3,16],[820,10,20]]);
  assert.equal(monthly.at(-1).cumPulls,254);
  assert.deepEqual(Array.from(w.getPackTiers('月卡復刻池','TWD'),t=>[t.price,t.qty,t.packPulls]),Array.from(monthly,t=>[t.price,t.qty,t.packPulls]));
  assert.ok(w.PACK_POOLS.includes('月卡復刻池')&&w.PACK_POOLS.includes('生日復刻池'));
  assert.ok(!w.PACK_POOLS.includes('月卡／生日復刻池'));
  assert.equal(mixed.at(-1).cumPulls,302);
  assert.equal(mixed.at(-1).cumCost,11640);
  for(const [code,prices,total] of [['HKD',[8,38,78,98,168,218],3102],['MYR',[4.9,22.9,49.9,59.9,99.9,124.9],1806.1]]){
    const tiers=w.getPackTiers('混池復刻池',code);
    assert.deepEqual(Array.from(tiers,t=>t.price),prices);
    assert.ok(tiers.every(t=>t.priceStatus==='confirmed'&&t.priceSource.includes('混池-')&&t.priceMethod.includes('使用者確認')));
    assert.equal(tiers.at(-1).cumCost,total);
  }
});
test('daily screenshot prices are confirmed while monthly prices retain their cross-pool evidence',()=>{
  const w=load();
  for(const [pool,currency,prices] of [
    ['日卡池','HKD',[5,8,38,78,98,218,428]],
    ['日卡池','MYR',[1.9,4.9,22.9,49.9,59.9,124.9,249.9]],
    ['月卡池','HKD',[5,8,38,68,98,218,368]],
    ['月卡池','MYR',[1.9,4.9,22.9,39.9,59.9,124.9,229.9]]
  ]){
    const tiers=w.getPackTiers(pool,currency);
    assert.deepEqual(Array.from(tiers,t=>t.price),prices);
    assert.ok(tiers.every(t=>t.priceStatus==='confirmed'));
    assert.ok(tiers.every(t=>t.priceMethod.includes(pool==='日卡池'?'玩家截圖實價':'使用者確認')));
    if(pool==='日卡池')assert.ok(tiers.every(t=>t.priceSource.includes('日卡池-')));
  }
  assert.equal(w.getPackTiers('月卡池','HKD').at(-1).cumCost,3033);
  assert.equal(w.getPackTiers('月卡池','MYR').at(-1).cumCost,1767.6);
  assert.equal(w.getPackTiers('月卡池','MYR').at(-1).per,null);
  w.REGIONAL_PACK_PRICES.push({pool:'月卡池',tier:'四',currency:'MYR',price:38.9,source:'new-player-screenshot'});
  assert.equal(w.getPackTiers('月卡池','MYR')[3].price,38.9);
  assert.equal(w.getPackTiers('月卡池','MYR')[3].priceStatus,'confirmed');
});
test('all event pools have confirmed HKD and MYR prices',()=>{
  const w=load();
  for(const currency of ['HKD','MYR']){
    for(const pool of ['日卡池','混池','月卡池','生日池','日卡復刻池','月卡復刻池','生日復刻池','混池復刻池']){
      assert.ok(w.getPackTiers(pool,currency).every(t=>t.priceStatus==='confirmed'),`${pool} ${currency}`);
    }
  }
  assert.ok(w.REGIONAL_PACK_PRICE_REFERENCES.every(r=>r.confirmed&&r.confirmedAt==='2026-10-24'));
});
test('missing daily TWD screenshot tier stays available without claiming screenshot evidence',()=>{
  const w=load(),tiers=w.getPackTiers('日卡池','TWD');
  assert.equal(tiers.length,7);
  assert.deepEqual([tiers[0].price,tiers[0].packPulls,tiers[0].qty],[15,1,5]);
  assert.equal(tiers[0].priceSource,'戀與深空_禮包總表');
  assert.ok(tiers.slice(1).every(t=>t.priceSource==='references/prices/日卡池-台幣.PNG'));
  assert.equal(tiers.at(-1).cumPulls,371);
  assert.equal(tiers.at(-1).cumCost,13635);
});
test('daily rerun uses its own screenshot prices and shared limits across all currencies',()=>{
  const w=load();
  for(const [currency,prices,total,file] of [
    ['TWD',[30,150,320,390,820],11450,'日卡復刻池-台幣.jpg'],
    ['HKD',[8,38,78,98,218],2986,'日卡復刻池-港幣.JPG'],
    ['MYR',[4.9,22.9,49.9,59.9,124.9],1751.8,'日卡復刻池-馬幣.JPG']
  ]){
    const tiers=w.getPackTiers('日卡復刻池',currency);
    assert.deepEqual(Array.from(tiers,t=>t.price),prices);
    assert.deepEqual(Array.from(tiers,t=>t.qty),[1,3,5,3,10]);
    assert.deepEqual(Array.from(tiers,t=>t.packPulls),[2,6,10,12,20]);
    assert.ok(tiers.every(t=>t.priceStatus==='confirmed'&&t.priceSource===`references/prices/${file}`));
    if(currency!=='TWD'){
      const rows=w.REGIONAL_PACK_PRICES.filter(r=>r.pool==='日卡復刻池'&&r.currency===currency);
      assert.equal(rows.length,5);
      assert.ok(rows.every(r=>r.received==='2026-12-21'));
      assert.deepEqual(Array.from(rows,r=>r.twdPrice),[30,150,320,390,820]);
    }
    assert.equal(tiers.at(-1).cumPulls,306);
    assert.equal(tiers.at(-1).cumCost,total);
  }
  assert.equal(w.OFFICIAL_TICKET_RULES['日卡復刻池'].initial,0);
  assert.equal(w.OFFICIAL_TICKET_RULES['日卡復刻池'].milestones.length,0);
  assert.deepEqual(Array.from(w.getPackTiers('生日復刻池'),t=>t.qty),[1,1,1,3,10]);
  assert.deepEqual(Array.from(w.getPackTiers('月卡復刻池'),t=>t.qty),[1,1,1,3,10]);
  assert.equal(w.PACK_POOL_ESTIMATES['日卡復刻池'],undefined);
  assert.ok(!w.REGIONAL_PACK_PRICE_REFERENCES.some(r=>r.pool==='日卡復刻池'));
  w.REGIONAL_PACK_PRICES=w.REGIONAL_PACK_PRICES.filter(r=>!(r.pool==='日卡復刻池'&&r.tier==='三'&&r.currency==='HKD'));
  assert.equal(w.resolvePackPrice('日卡復刻池','三','HKD').status,'missing');
  assert.equal(w.resolvePackPrice('生日復刻池','三','HKD').price,68);
});
test('unknown or conflicting prices stay unknown, and unknown pulls are not given a single-pull cost',()=>{
  const w=load();
  w.REGIONAL_PACK_PRICES.push({pool:'混池',tier:'四',currency:'HKD',price:68,source:'conflict'});
  assert.equal(w.getPackTiers('混池','HKD')[3].price,null);
  assert.equal(w.getPackTiers('混池','HKD').at(-1).cumCost,null);
  assert.equal(w.getPackTiers('日卡池','HKD')[3].price,78);
  w.REGIONAL_PACK_PRICES.push({pool:'日卡池',tier:'四',currency:'HKD',price:68,source:'daily-conflict'});
  assert.equal(w.getPackTiers('日卡池','HKD')[3].price,null);
  w.REGIONAL_PACK_PRICES=w.REGIONAL_PACK_PRICES.filter(r=>!(r.pool==='日卡池'&&r.tier==='三'&&r.currency==='MYR'));
  assert.equal(w.resolvePackPrice('日卡池','三','MYR').status,'missing');
  assert.equal(w.getPackTiers('混池復刻池','HKD')[2].price,null);
  assert.equal(w.getPackTiers('混池復刻池','HKD').at(-1).cumCost,null);
  w.REGIONAL_PACK_PRICES=w.REGIONAL_PACK_PRICES.filter(r=>!(r.pool==='生日池'&&r.tier==='四'&&r.currency==='MYR'));
  assert.equal(w.getPackTiers('月卡池','MYR')[3].price,null);
  assert.equal(w.getPackTiers('月卡池','MYR').at(-1).per,null);
  assert.equal(w.resolvePackPrice('協會補給','Lv65','MYR').price,null);
  assert.equal(w.formatMoney(null,'MYR'),'待確認');
  assert.equal(w.formatMoney(4.9,'MYR'),'RM4.9');
});
