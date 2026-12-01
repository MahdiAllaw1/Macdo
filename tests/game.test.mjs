import test from 'node:test';
import assert from 'node:assert/strict';
import { breadSections, items, recipes } from '../src/catalogue.ts';
import { grade, newBoard, newHistory, nextReview, pending, record } from '../src/game.ts';

const recipe = id => recipes.find(r => r.id === id);
const baseline = r => ({
  bread:r.breadType,
  middleStacked:r.breadType==='mac',
  closed:r.breadType==='mac',
  placed:r.steps.map(s => ({id:s.ingredientId,target:s.target ?? 'bottom',quantity:s.quantity ?? 1,measure:s.measurement})),
});
test('all 26 regular orders reference valid station items and can be completed without packaging',()=>{
  assert.equal(new Set(recipes.map(r=>r.id)).size,26);
  for(const r of recipes){
    for(const s of r.steps) assert.ok(items[s.ingredientId]);
    assert.deepEqual(grade(r,baseline(r)),[],r.name);
  }
});
test('Big Mac has a separate talon, middle slice, and crown',()=>{
  assert.deepEqual(breadSections('mac'),['top','bottom','middle']);
  assert.deepEqual(breadSections('reg'),['top','bottom']);
  const r=recipe('bigmac');
  const b=baseline(r);
  assert.ok(b.placed.some(p=>p.target==='bottom'));
  assert.ok(b.placed.some(p=>p.target==='middle'));
  assert.deepEqual(grade(r,b),[]);
});
test('a missing ingredient is a component error only',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.placed=b.placed.filter(p=>p.id!=='cheddar');
  assert.deepEqual(grade(r,b).map(i=>[i.level,i.code,i.id]),[[1,'missing','cheddar']]);
});
test('same ingredient on the wrong bread section is a placement error',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.placed.find(p=>p.id==='pickles').target='top';
  assert.ok(grade(r,b).some(i=>i.code==='placement'));
});
test('ketchup before moutarde is NOT an error in the cheeseburger',()=>{
  const r=recipe('ches'),b=baseline(r);
  [b.placed[0],b.placed[1]]=[b.placed[1],b.placed[0]];
  assert.deepEqual(grade(r,b),[]);
});
test('same verified quantities in another sequence are not marked wrong',()=>{
  const r=recipe('doubleches'),b=baseline(r);
  const c=b.placed.findIndex(p=>p.id==='cheddar');
  [b.placed[c],b.placed[c+1]]=[b.placed[c+1],b.placed[c]];
  assert.deepEqual(grade(r,b),[]);
});
test('same sauce quantity is independent on each Big Mac section',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.placed.find(p=>p.id==='macSauce'&&p.target==='middle').quantity=2;
  assert.deepEqual(grade(r,b).map(i=>[i.level,i.id]),[[2,'macSauce']]);
});
test('component and quantity errors can appear together',()=>{
  const r=recipe('mcchicken'),b=baseline(r);
  b.placed.find(p=>p.id==='chickenSauce').quantity=1;
  b.bread='280bun';
  b.placed.push({id:'egg',target:'top',quantity:1,measure:'piece'});
  assert.deepEqual(grade(r,b).map(i=>[i.level,i.code]),[[1,'bread'],[2,'quantity'],[1,'extra']]);
});
test('unknown gram values grade placement and presence without guessing a quantity',()=>{
  const r=recipe('mcchicken'),b=baseline(r);
  b.placed.find(p=>p.id==='lettuce').quantity=19;
  assert.deepEqual(grade(r,b),[]);
});
test('sharing uses counted pieces without any packaging requirement',()=>{
  const r=recipe('share'),b=baseline(r);
  assert.deepEqual(grade(r,b),[]);
  b.placed[0].quantity=9;
  assert.deepEqual(grade(r,b).map(i=>[i.level,i.id]),[[2,'nugget']]);
});
test('no packaging step is necessary, including recipes with unknown wrapping',()=>{
  const r=recipe('mcfish'),b=baseline(r);
  assert.deepEqual(grade(r,b),[]);
});
test('review excludes successful orders and keeps failed ones only until corrected',()=>{
  const ids=['share','bigmac','ches'];
  let h=newHistory();
  h=record(h,recipe('share'),[],'guided');
  for(const id of ['bigmac','ches']) h=record(h,recipe(id),grade(recipe(id),newBoard()),'guided');
  h=nextReview(h,ids);
  assert.deepEqual(new Set(h.reviewQueue),new Set(['bigmac','ches']));
  for(const id of h.reviewQueue) h=record(h,recipe(id),id==='ches'?grade(recipe(id),newBoard()):[],'review');
  assert.equal(h.reviewCycles,1);
  assert.deepEqual(pending(h),['ches']);
  h=nextReview(h,ids);
  assert.deepEqual(h.reviewQueue,['ches']);
  h=record(h,recipe('ches'),[],'review');
  assert.deepEqual(nextReview(h,ids).reviewQueue,[]);
});

test('Big Mac assembly requires transfer of whole middle bread, then crown closure',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.middleStacked=false;
  b.closed=false;
  assert.deepEqual(new Set(grade(r,b).map(i=>i.code)),new Set(['assembly','closing']));
  b.middleStacked=true;
  assert.deepEqual(grade(r,b).map(i=>i.code),['closing']);
  b.closed=true;
  assert.deepEqual(grade(r,b),[]);
});
test('regular cheeseburger does not require an intermediate transfer or closing action',()=>{
  const r=recipe('ches'),b=baseline(r);
  assert.deepEqual(grade(r,b),[]);
});
