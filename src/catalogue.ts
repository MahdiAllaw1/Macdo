export const tabs = ['Pain', 'Sauces', 'Garnitures', 'Protéines'] as const;
export type Tab = typeof tabs[number] | 'Emballage';
export type Target = 'bottom' | 'middle' | 'top' | 'tray';
export const breadSections = (bread: string | null): Target[] => bread === 'mac' ? ['top','bottom','middle'] : bread ? ['top','bottom'] : ['tray'];
export type Measure = 'piece' | 'application' | 'grams';
export type Ingredient = { id: string; name: string; tab: Tab; art: string; ar?: string; group?: string };
const item = (id: string, name: string, tab: Tab, art = id, ar?: string, group?: string): Ingredient =>
  ({ id, name, tab, art, ar, group });
const bread = (id: string, name: string) => item(id, name, 'Pain');
const sauce = (id: string, name: string, ar?: string) => item(id, name, 'Sauces', id, ar);
const garnish = (id: string, name: string, ar?: string, art = id) => item(id, name, 'Garnitures', art, ar);
const protein = (id: string, name: string, group: string, art = id) => item(id, name, 'Protéines', art, undefined, group);
const pack = (id: string, name: string, art = 'paper') => item(id, name, 'Emballage', art);
export const ingredients = [
  bread('reg', 'Pain Reg'), bread('mac', 'Pain Mac'), bread('royal', 'Pain Royal'), bread('280bun', 'Pain 280'),
  bread('cboBun', 'Pain CBO'), bread('arch', 'Pain Big Arch'), bread('muffin', 'Pain muffin'),
  sauce('ketchup', 'Ketchup', 'كاتشب'), sauce('mustard', 'Moutarde', 'خردل'), sauce('ranch', 'Ranch', 'رانش'),
  sauce('macSauce', 'Sauce Big Mac'), sauce('chickenSauce', 'Sauce McChicken'), sauce('deluxe', 'Sauce Deluxe'),
  sauce('tasty', 'Sauce Big Tasty'), sauce('cboSauce', 'Sauce CBO'), sauce('filetSauce', 'Sauce Filet'),
  sauce('extreme', 'Sauce McExtreme'),
  garnish('lettuce', 'Salade Mac', 'خسّ'), garnish('onion', 'Oignons', 'بصل', 'onion'),
  garnish('friedOnion', 'Oignons frits', 'بصل مقلي مقرمش'),
  garnish('pickles', 'Cornichons', 'مخلل خيار'), garnish('cheddar', 'Cheddar', 'جبنة شيدر'),
  garnish('gouda', 'Gouda', 'جبنة غودا'),
  garnish('emmental', 'Emmental'), garnish('tomato', 'Tomate', 'بندورة'),
  garnish('bacon', 'Bacon'), garnish('egg', 'Œuf', 'بيضة'), garnish('butter', 'Beurre', 'زبدة'),
  protein('beef10', 'Steak 10:1', 'Bœuf 10:1 · gauche', 'beef'),
  protein('beef4', 'Steak 4:1', 'Bœuf 4:1 · milieu', 'beef'),
  protein('beef3', 'Steak 3:1', 'Bœuf 3:1 · droite', 'beef'),
  protein('mcChicken', 'Poulet McChicken', 'Poulet', 'chicken'), protein('dealPatty', 'Poulet McDeal', 'Poulet', 'chicken'),
  protein('cboPatty', 'Poulet CBO', 'Poulet', 'chicken'), protein('nugget', 'Chicken McNugget', 'Poulet'),
  protein('delight', 'Chicken Delight', 'Poulet'), protein('fish', 'Filet de poisson pané', 'Poisson'),
  protein('veggieNugget', 'Veggie McPlant Nugget', 'Veggie', 'nugget'),
  pack('paperReg', 'Papier Reg'), pack('paperRoyal', 'Papier Royal'), pack('paperTasty', 'Papier Big Tasty'),
  pack('paperCbo', 'Papier CBO'), pack('paper280', 'Papier 280'), pack('paperExtreme', 'Papier McExtreme'),
  pack('paperFish', 'Papier poisson'), pack('paperMuffin', 'Papier muffin'),
  pack('boxMac', 'Boîte Big Mac', 'box'), pack('boxShare', 'Boîte à emporter', 'box'), pack('trayShare', 'Bol sur place', 'bowl'),
];
export const items = Object.fromEntries(ingredients.map(i => [i.id, i]));
export const targetNames: Record<Target, string> = {bottom:'Talon (bas)', middle:'Pain intermédiaire', top:'Couronne (haut)', tray:'Barquette'};
export type Step = {ingredientId: string; quantity: number | null; target: Target | null; sequence: number;
  measurement: Measure; verificationStatus: 'verified' | 'needs_verification'};
export type Recipe = {id: string; name: string; category: string; breadType: string | null; steps: Step[];
  packaging: string | 'service' | null; source: string; needsVerification: boolean; notes: string};
type Row = [string, number | null, (Target | null)?, Measure?, 'needs_verification'?];
const photo = 'Panneaux Grand’Place fournis, sections 1–4 et 6';
const make = (id: string, name: string, category: string, breadType: string | null, packaging: Recipe['packaging'],
  rows: Row[], notes = '', source = photo): Recipe => {
  const steps = rows.map(([ingredientId, quantity, target = 'bottom', measurement, flag], sequence): Step => ({
    ingredientId, quantity, target, sequence: sequence + 1,
    measurement: measurement ?? (items[ingredientId].tab === 'Sauces' ? 'application' : 'piece'),
    verificationStatus: flag || quantity === null || target === null ? 'needs_verification' : 'verified',
  }));
  return {id, name, category, breadType, packaging, steps, source, needsVerification: Boolean(notes || steps.some(s => s.verificationStatus === 'needs_verification')), notes};
};
const b10 = 'Bœuf 10:1', b4 = 'Bœuf 4:1', b3 = 'Bœuf 3:1', chicken = 'Poulet', fishEgg = 'Poisson / Egg';
const condiments: Row[] = [['mustard',null],['ketchup',null]];
const regBase: Row[] = [...condiments,['pickles',1]];
const salad: Row = ['lettuce',null,'bottom','grams'];
const onions: Row = ['onion',null,'bottom','grams'];
const deal: Row[] = [['ketchup',null],['ranch',null],salad];
const royal: Row[] = [...condiments,onions,['pickles',2]];
// Shared blueprints keep the 1V and 2V variants identical except for their steak count.
// The two visible pale slices on the Big Tasty board are Emmental, not 'cheddar blanc'.
const bigTasty = (pattyCount: 1 | 2): Row[] => [
  ['tasty',1],onions,salad,['tomato',2],['emmental',1],['beef4',pattyCount],['emmental',1],
];
const mcExtreme = (pattyCount: 1 | 2): Row[] => [
  ['extreme',1,'top'],['extreme',1],onions,['bacon',2],['gouda',1],['beef3',pattyCount],['gouda',1],
];
// User confirmed McChicken sauce, not a fictional 'Fish New York' sauce.
// The exact number of applications is still subject to confirmation.
const fishNy = (fishCount: 1 | 2): Row[] => [
  ['mustard',null],['chickenSauce',2,'bottom','application','needs_verification'],onions,
  ['pickles',2],salad,['tomato',1],['fish',fishCount],['emmental',1],
];
export const recipes: Recipe[] = [
  make('bigmac','Big Mac',b10,'mac','boxMac',[
    ['macSauce',1],['onion',null,'bottom','grams'],salad,['cheddar',1],['beef10',1],
    ['macSauce',1,'middle'],['onion',null,'middle','grams'],['lettuce',null,'middle','grams'],['pickles',2,'middle'],['beef10',1,'middle'],
  ],'Confirmer les grammages et l’ordre relatif salade/oignons.'),
  make('ches','Cheeseburger',b10,'reg','paperReg',[...regBase,['cheddar',1],['beef10',1]],'Confirmer les doses et les quantités d’oignons habituels, si présents.'),
  make('mcchicken','McChicken',chicken,'royal',null,[['chickenSauce',2],salad,['mcChicken',1]],'Confirmer le grammage de salade.'),
  make('hamb','Hamburger',b10,'reg','paperReg',[...regBase,['beef10',1]],'Confirmer les doses et les quantités d’oignons habituels, si présents.'),
  make('doubleches','Double Cheeseburger',b10,'reg','paperReg',[...condiments,['pickles',2],['cheddar',1],['beef10',1],['cheddar',1],['beef10',1]],'Cornichons x2 confirmés par l’équipier. Confirmer les doses et la présence d’oignons habituels.'),
  make('filet','Filet-O-Fish',fishEgg,'reg',null,[['filetSauce',1],['fish',1],['cheddar',0.5]],'Sauce Filet confirmée par l’équipier. Demi-tranche de cheddar (0,5) d’après le panneau ; vérifier le chauffage du pain.'),
  make('cbo','CBO',chicken,'cboBun','paperCbo',[['cboSauce',2],['friedOnion',null,'bottom','grams'],salad,['bacon',2],['cheddar',1],['cboPatty',1]],'Confirmer les grammages.'),
  make('royalcheese','Royal Cheese',b4,'royal','paperRoyal',[...royal,['cheddar',1],['beef4',1],['cheddar',1]],'Confirmer les doses et les oignons.'),
  make('doublebacon','Double Cheese Bacon',b10,'reg','paperReg',[...condiments,['pickles',2],['cheddar',1],['bacon',2],['beef10',1],['cheddar',1],['beef10',1]],'Cornichons x2 confirmés par l’équipier. Confirmer les doses et la présence d’oignons habituels.'),
  make('royaldeluxe','Royal Deluxe',b4,'royal','paperRoyal',[['deluxe',2],onions,salad,['tomato',1],['cheddar',1],['beef4',1]],'Confirmer les grammages.'),
  make('tasty1','Big Tasty 1V',b4,'arch','paperTasty',bigTasty(1),'Emmental confirmé par l’équipier ; grammages à confirmer. Même garniture que Big Tasty 2V, viande seule change.'),
  make('royalbacon','Royal Bacon',b4,'royal','paperRoyal',[...royal,['bacon',2],['beef4',1],['cheddar',1]],'Confirmer les doses et les oignons.'),
  make('280','280 Original',b3,'280bun','paper280',[['ketchup',null],['chickenSauce',1],onions,['tomato',2],['cheddar',2],['beef3',1],['emmental',1]],'Sauce McChicken x1 confirmée par l’équipier ; ketchup et grammages encore à confirmer.'),
  make('dealbeef','Deal Bœuf',b10,'reg','paperReg',[...deal,['beef10',1],['cheddar',1],['beef10',1]],'Confirmer les doses de ketchup et de Ranch.'),
  make('dealchicken','Deal Chicken',chicken,'reg','paperReg',[...deal,['dealPatty',2,'bottom','piece','needs_verification']],'Deux pièces sont dessinées sur le panneau. Confirmer le nombre et les doses de ketchup et de Ranch.'),
  make('mcfish','McFish / Ketchup',fishEgg,'reg',null,[['ketchup',null],['fish',1]],'Confirmer la dose de ketchup.'),
  make('dealfish','Deal Poisson',fishEgg,'reg','paperReg',[...deal,['tomato',1],['fish',1]],'Confirmer les doses de ketchup et de Ranch.'),
  make('tasty2','Big Tasty 2V',b4,'arch','paperTasty',bigTasty(2),'Emmental confirmé par l’équipier ; grammages à confirmer. Même garniture que Big Tasty 1V, viande seule change.'),
  make('extreme1','McExtreme 1V',b3,'arch','paperExtreme',mcExtreme(1),'Même garniture que McExtreme 2V, steak x1 ; confirmer les grammages.'),
  make('extreme2','McExtreme 2V',b3,'arch','paperExtreme',mcExtreme(2),'Même garniture que McExtreme 1V, steak x2 ; confirmer les grammages.'),
  make('doublefilet','Double Filet-O-Fish',fishEgg,'reg',null,[['filetSauce',1],['fish',1],['cheddar',1],['fish',1]],'Sauce Filet confirmée par l’équipier ; confirmer le dosage et la chauffe du pain.'),
  make('fishny','Fish New York',fishEgg,'royal','paperFish',fishNy(1),'Sauce McChicken confirmée par l’équipier ; quantité de cette sauce, moutarde et grammages à confirmer.'),
  make('fishny2','Double Fish New York',fishEgg,'royal','paperFish',fishNy(2),'Sauce McChicken confirmée par l’équipier ; quantité de cette sauce, moutarde et grammages à confirmer.'),
  make('eggches','Egg & Cheese McMuffin',fishEgg,'muffin',null,[['butter',null],['egg',1],['cheddar',1]],'Confirmer le beurre. Le panneau indique une base beurrée.'),
  make('eggbacon','Egg & Bacon McMuffin',fishEgg,'muffin',null,[['butter',null],['bacon',2],['egg',1],['cheddar',1]],'Confirmer le beurre. Le panneau indique une base beurrée.'),
  make('share','Boîte à partager 10 + 4',chicken,null,'service',[['nugget',10,'tray'],['delight',4,'tray']],'Le catalogue France prévoit aussi trois sauces au choix. Leur remise annexe est à confirmer localement.',photo + ' et catalogue France'),
];
export const nationalOnly = ['Croque McDo','Veggie McPlant Nuggets','McWrap Veggie','McWrap New York & Poulet Bacon','P’tit Wrap Ranch','P’tit Wrap Ranch Veggie','Chicken McNuggets et boîte de 20'];
