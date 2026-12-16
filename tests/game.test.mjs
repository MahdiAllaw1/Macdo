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
test('all expanded recipes reference valid station items and can be completed without packaging',()=>{
  assert.ok(new Set(recipes.map(r=>r.id)).size>=43);
  for(const r of recipes){
    for(const s of r.steps) assert.ok(items[s.ingredientId]);
    assert.deepEqual(grade(r,baseline(r)),[],r.name);
  }
});
test('Big Mac displays two assembly faces with intermediate already on the top',()=>{
  assert.deepEqual(breadSections('mac'),['top','bottom']);
  assert.ok(recipe('bigmac').steps.every(s=>['top','bottom'].includes(s.target)));
  assert.deepEqual(breadSections('reg'),['top','bottom']);
  const r=recipe('bigmac');
  const b=baseline(r);
  assert.ok(b.placed.some(p=>p.target==='bottom'));
  assert.ok(b.placed.some(p=>p.target==='top'));
  assert.ok(!b.placed.some(p=>p.target==='middle')); 
  assert.deepEqual(grade(r,b),[]);
});
test('a missing ingredient is a component error only',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.placed=b.placed.filter(p=>p.id!=='cheddar');
  assert.deepEqual(grade(r,b).map(i=>[i.level,i.code,i.id]),[[1,'missing','cheddar']]);
});
test('any ingredient on any bread half is accepted when type and total dose are correct',()=>{
  for(const r of recipes){
    const b=baseline(r);
    b.placed=b.placed.map((p,i)=>({...p,target:r.breadType==='mac'?i%2?'top':'bottom':'top'})).reverse();
    assert.deepEqual(grade(r,b),[],r.name);
  }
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
test('Big Mac sauce x2 can be placed entirely on one half without penalty',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  const a=b.placed.find(p=>p.id==='macSauce'&&p.target==='top');
  a.quantity=2;
  b.placed=b.placed.filter(p=>p.id!=='macSauce'||p===a);
  assert.deepEqual(grade(r,b),[]);
  a.quantity=1;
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

test('Big Mac requires no extra transfer or closing clicks',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.middleStacked=false;
  b.closed=false;
  assert.deepEqual(grade(r,b),[]);
});
test('Big Mac accepts swapping all face garnitures (cornichons and cheddar)',()=>{
  const r=recipe('bigmac'),b=baseline(r);
  b.placed=b.placed.map(p=>({...p,target:p.target==='top'?'bottom':p.target==='bottom'?'top':p.target}));
  b.middleStacked=false;b.closed=false;
  assert.deepEqual(grade(r,b),[]);
});
test('regular cheeseburger does not require an intermediate transfer or closing action',()=>{
  const r=recipe('ches'),b=baseline(r);
  assert.deepEqual(grade(r,b),[]);
});

test('station catalogue has exactly two onion choices and three real cheese varieties',()=>{
  const garnishes=Object.values(items).filter(i=>i.tab==='Garnitures');
  assert.deepEqual(garnishes.filter(i=>['onion','friedOnion'].includes(i.id)).map(i=>i.name).sort(),
    ['Oignons','Oignons frits']);
  assert.deepEqual(garnishes.filter(i=>['cheddar','emmental','gouda'].includes(i.id)).map(i=>i.name).sort(),
    ['Cheddar','Emmental','Gouda']);
  for(const id of ['rawOnion','choppedOnion','whiteCheddar','halfCheddar','fishSauce','280sauce','tartar']){
    assert.equal(items[id],undefined,`obsolete ingredient ${id}`);
    assert.ok(recipes.every(r=>!r.steps.some(s=>s.ingredientId===id)));
  }
});
test('both double-cheese products use TWO cornichons',()=>{
  for(const id of ['doubleches','doublebacon']){
    const r=recipe(id);
    assert.equal(r.steps.filter(s=>s.ingredientId==='pickles').reduce((n,s)=>n+s.quantity,0),2);
    const b=baseline(r);
    b.placed.find(p=>p.id==='pickles').quantity=1;
    assert.ok(grade(r,b).some(i=>i.level===2&&i.id==='pickles'));
  }
});
test('Filet sauce only for filets, and half-cheddar is a half quantity not a new cheese',()=>{
  for(const id of ['filet','doublefilet']){
    const r=recipe(id);
    assert.ok(r.steps.some(s=>s.ingredientId==='filetSauce'));
    assert.ok(!r.steps.some(s=>s.ingredientId==='tartar'));
  }
  assert.equal(recipe('filet').steps.find(s=>s.ingredientId==='cheddar').quantity,0.5);
  const b=baseline(recipe('filet'));
  assert.deepEqual(grade(recipe('filet'),b),[]);
  b.placed.find(p=>p.id==='cheddar').quantity=1;
  assert.ok(grade(recipe('filet'),b).some(i=>i.level===2&&i.id==='cheddar'));
});
test('280 requires exactly one McChicken sauce instead of nonexistent 280 sauce',()=>{
  const r=recipe('280');
  assert.equal(r.steps.find(s=>s.ingredientId==='chickenSauce')?.quantity,1);
  assert.equal(r.steps.find(s=>s.ingredientId==='chickenSauce')?.verificationStatus,'verified');
});
test('both Fish New York products use McChicken sauce and Emmental',()=>{
  for(const id of ['fishny','fishny2']){
    const r=recipe(id);
    assert.ok(r.steps.some(s=>s.ingredientId==='chickenSauce'));
    assert.ok(r.steps.some(s=>s.ingredientId==='emmental'));
    assert.ok(!r.steps.some(s=>s.ingredientId==='whiteCheddar'));
  }
});
function total(r,id){return r.steps.filter(s=>s.ingredientId===id).reduce((n,s)=>n+(s.quantity??0),0);}
function nonProteinSignature(r,protein){return r.steps.filter(s=>s.ingredientId!==protein).map(s=>[s.ingredientId,s.quantity,s.target,s.measurement]);}
test('1V and 2V Big Tasty share ingredients except beef4 count and use Emmental',()=>{
  const one=recipe('tasty1'),two=recipe('tasty2');
  assert.deepEqual(nonProteinSignature(one,'beef4'),nonProteinSignature(two,'beef4'));
  assert.equal(total(one,'beef4'),1);assert.equal(total(two,'beef4'),2);
  assert.equal(total(one,'emmental'),2);assert.equal(total(two,'emmental'),2);
});
test('1V and 2V McExtreme share ingredients except beef3 count',()=>{
  const one=recipe('extreme1'),two=recipe('extreme2');
  assert.deepEqual(nonProteinSignature(one,'beef3'),nonProteinSignature(two,'beef3'));
  assert.equal(total(one,'beef3'),1);assert.equal(total(two,'beef3'),2);
  assert.equal(total(one,'gouda'),2);assert.equal(total(two,'gouda'),2);
});
test('Fish New York regular and double share same garnitures except fish count',()=>{
  const one=recipe('fishny'),two=recipe('fishny2');
  assert.deepEqual(nonProteinSignature(one,'fish'),nonProteinSignature(two,'fish'));
  assert.equal(total(one,'fish'),1);assert.equal(total(two,'fish'),2);
});

test('all wrap types are one galette area, not left/right burger halves',()=>{
  assert.deepEqual(breadSections('wrapSmall'),['tray']);
  assert.deepEqual(breadSections('wrapLarge'),['tray']);
  for(const r of recipes.filter(x=>x.category==='Wraps')){
    assert.ok(r.steps.every(step=>step.target==='tray'));
    assert.deepEqual(grade(r,baseline(r)),[],r.name);
  }
});
test('small Ranch wrap contains the user-confirmed ingredients',()=>{
  const r=recipe('ptitwrapranch');
  assert.equal(r.breadType,'wrapSmall');
  assert.deepEqual(new Set(r.steps.map(s=>s.ingredientId)),new Set(['ranch','friedOnion','lettuce','cheddar','ptitChicken']));
});
test('campaign board products and large New York wrap are included',()=>{
  for(const id of ['chickenraclette','beefbeaufort','duofromager','beefsanta1','beefsanta2','chickensanta1','chickensanta2','ultracheddar1','ultracheddar2','mcwrapnybacon','bigarch','bigmacbacon','ptitchicken','mcfishmayo']){
    assert.ok(recipe(id),id);
  }
  assert.equal(recipe('mcwrapnybacon').breadType,'wrapLarge');
});
test('both double cheese products still have two pickles',()=>{
  for(const id of ['doubleches','doublebacon']) assert.equal(recipe(id).steps.find(s=>s.ingredientId==='pickles').quantity,2);
});

test('Big Mac requires ZERO onions and scores only ingredients and total verified doses',()=>{
  const r=recipe('bigmac');
  assert.equal(r.steps.some(s=>s.ingredientId==='onion'||s.ingredientId==='friedOnion'),false);
  assert.equal(total(r,'macSauce'),2);
  assert.equal(total(r,'pickles'),2);
  assert.equal(total(r,'cheddar'),1);
  assert.equal(total(r,'beef10'),2);
  let b=baseline(r);
  assert.deepEqual(grade(r,b),[]);
  b.placed.push({id:'onion',quantity:1,target:'top',measure:'grams'});
  assert.deepEqual(grade(r,b).map(i=>[i.level,i.code,i.id]),[[1,'extra','onion']]);
});
test('the same correct ingredients are valid in ANY position, ANY order, for all products',()=>{
  for(const r of recipes){
    const b=baseline(r);
    b.placed=b.placed.reverse().map((p,i)=>({...p,target:i%2?'bottom':'top'}));
    assert.deepEqual(grade(r,b),[],r.name);
  }
});
test('extra and missing ingredients are level 1; incorrect verified total quantity level 2',()=>{
  const r=recipe('doubleches'),b=baseline(r);
  b.placed.find(p=>p.id==='pickles').quantity=1;
  b.placed.push({id:'onion',target:'top',quantity:1,measure:'grams'});
  b.placed=b.placed.filter(p=>p.id!=='mustard');
  const all=grade(r,b);
  assert.ok(all.some(i=>i.level===2&&i.id==='pickles'));
  assert.ok(all.some(i=>i.level===1&&i.code==='extra'&&i.id==='onion'));
  assert.ok(all.some(i=>i.level===1&&i.code==='missing'&&i.id==='mustard'));
  assert.ok(all.every(i=>i.code!=='placement'&&i.code!=='sequence'));
});

// V6 : compare deliberately against photographed panels, not invented menu data.
test('all 8 source photos additions are present, including previously absent boards',()=>{
  const added=['mcfishmayo','ptitchicken','bigmacbacon','bigarch',
    'beefsanta1','beefsanta2','chickensanta1','chickensanta2'];
  for(const id of added) assert.ok(recipe(id),`Missing photographed product ${id}`);
  assert.ok(recipes.length>=48);
});
test('McFish Mayo and Ketchup are distinct, same fish protein',()=>{
  assert.equal(total(recipe('mcfish'),'ketchup'),1);
  assert.equal(total(recipe('mcfishmayo'),'mayo'),1);
  assert.equal(total(recipe('mcfish'),'fish'),1);
  assert.equal(total(recipe('mcfishmayo'),'fish'),1);
});
test('P’tit Chicken uses sauce McChicken, salad and its own chicken piece',()=>{
 const r=recipe('ptitchicken');
 assert.equal(r.breadType,'reg');
 assert.equal(total(r,'chickenSauce'),1);
 assert.equal(total(r,'ptitChicken'),1);
 assert.ok(r.steps.some(x=>x.ingredientId==='lettuce'));
});
test('large McWrap differs from P’tit Wrap, preserving distinct protein counts',()=>{
 const large=recipe('mcwrapnybacon'),small=recipe('ptitwrapny');
 assert.equal(total(large,'wrapChicken'),2);
 assert.equal(total(large,'bacon'),2);
 assert.equal(total(large,'tomato'),2);
 assert.equal(total(large,'cheddar'),1);
 assert.equal(total(large,'cboSauce'),2);
 assert.equal(total(small,'ptitChicken'),1);
 assert.equal(total(small,'cheddar'),0.5);
 assert.equal(total(small,'cboSauce'),1);
 assert.ok(large.steps.some(x=>x.ingredientId==='batavia'));
});
test('veggie wraps pictured x2 P’tit, x4 McWrap',()=>{
 assert.equal(total(recipe('ptitwrapranchveggie'),'veggieNugget'),2);
 assert.equal(total(recipe('ptitwrapnyveggie'),'veggieNugget'),2);
 assert.equal(total(recipe('mcwrapveggie'),'veggieNugget'),4);
 assert.equal(total(recipe('mcwrapveggie'),'cboSauce'),2);
});
test('the Santa variants are the same recipe except protein count',()=>{
 for(const prefix of ['beefsanta','chickensanta']){
   const one=recipe(prefix+'1'),two=recipe(prefix+'2');
   const protein=prefix==='beefsanta'?'beef4':'cboPatty';
   assert.deepEqual(nonProteinSignature(one,protein),nonProteinSignature(two,protein));
   assert.equal(total(one,protein),1);assert.equal(total(two,protein),2);
   assert.equal(total(one,'mapleSauce'),2);
 }
});
test('Big Arch is two 4:1 patties, three pale cheese and three pickles',()=>{
 const r=recipe('bigarch');
 assert.equal(total(r,'beef4'),2);
 assert.equal(total(r,'emmental'),3);
 assert.equal(total(r,'pickles'),3);
 assert.equal(total(r,'archSauce'),2);
});
test('Big Mac Bacon adds bacon without adding separate onions to the Big Mac',()=>{
 const basic=recipe('bigmac'),bacon=recipe('bigmacbacon');
 assert.equal(total(bacon,'bacon'),2);
 assert.equal(total(bacon,'beef10'),2);
 assert.equal(total(bacon,'macSauce'),2);
 assert.equal(total(bacon,'pickles'),total(basic,'pickles'));
 assert.equal(total(bacon,'onion'),0);
});
test('Ultra Cheddar 2V adds beef and cheddar; both require 5 jalapeños',()=>{
 assert.equal(total(recipe('ultracheddar1'),'jalapeno'),5);
 assert.equal(total(recipe('ultracheddar2'),'jalapeno'),5);
 assert.equal(total(recipe('ultracheddar1'),'cheddar'),2);
 assert.equal(total(recipe('ultracheddar2'),'cheddar'),3);
 assert.equal(total(recipe('ultracheddar2'),'beef3'),2);
});
test('New York fish sauce remains McChicken as confirmed by employee',()=>{
 assert.equal(total(recipe('fishny'),'chickenSauce'),2);
 assert.equal(total(recipe('fishny2'),'chickenSauce'),2);
 assert.equal(total(recipe('fishny'),'mustard'),2);
});
test('speculative Nagi Bao recipes without photographic support are excluded',()=>{
 assert.equal(recipes.some(x=>x.id.startsWith('nagibao')),false);
});
