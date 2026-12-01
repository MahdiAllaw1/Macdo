export const tabs = ['Pain', 'Sauces', 'Garnitures', 'Protéines'] as const;
export type Tab = typeof tabs[number] | 'Emballage';
export type Target = 'bottom' | 'middle' | 'top' | 'tray';
export const breadSections = (bread: string | null): Target[] => bread === 'mac' ? ['bottom','middle','top'] : bread ? ['bottom','top'] : ['tray'];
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
  sauce('tasty', 'Sauce Big Tasty'), sauce('cboSauce', 'Sauce CBO'), sauce('tartar', 'Sauce tartare'),
  sauce('extreme', 'Sauce McExtreme'), sauce('fishSauce', 'Sauce Fish New York'), sauce('280sauce', 'Sauce 280'),
  garnish('lettuce', 'Salade Mac', 'خسّ'), garnish('rawOnion', 'Oignons frais', 'بصل نيّ', 'onion'),
  garnish('choppedOnion', 'Oignons réhydratés', 'بصل مرطّب', 'onion'),
  garnish('friedOnion', 'Oignons frits', 'بصل مقلي مقرمش'),
  garnish('pickles', 'Cornichons', 'مخلل خيار'), garnish('cheddar', 'Cheddar', 'جبنة شيدر'),
  garnish('halfCheddar', 'Demi-tranche de cheddar', undefined, 'halfCheddar'),
  garnish('whiteCheddar', 'Cheddar blanc'), garnish('gouda', 'Gouda', 'جبنة غودا'),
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
const onions: Row = ['rawOnion',null,'bottom','grams'];
const deal: Row[] = [['ketchup',null],['ranch',null],salad];
const royal: Row[] = [...condiments,onions,['pickles',2]];
const tastyBase: Row[] = [['tasty',1],onions,salad,['tomato',2],['emmental',1]];
const extremeBase: Row[] = [['extreme',1],onions,['bacon',2],['gouda',1],['beef3',1],['gouda',1]];
const fishNy: Row[] = [['mustard',null],['fishSauce',2,'bottom','application','needs_verification'],onions,
  ['pickles',2],salad,['tomato',1],['fish',1],['whiteCheddar',1]];
export const recipes: Recipe[] = [
  make('bigmac','Big Mac',b10,'mac','boxMac',[
    ['macSauce',1],['choppedOnion',null,'bottom','grams'],salad,['cheddar',1],['beef10',1],
    ['macSauce',1,'middle'],['choppedOnion',null,'middle','grams'],['lettuce',null,'middle','grams'],['pickles',2,'middle'],['beef10',1,'middle'],
  ],'Confirmer les grammages et l’ordre relatif salade/oignons.'),
  make('ches','Cheeseburger',b10,'reg','paperReg',[...regBase,['cheddar',1],['beef10',1]],'Confirmer les doses et la présence locale d’oignons réhydratés.'),
  make('mcchicken','McChicken',chicken,'royal',null,[['chickenSauce',2],salad,['mcChicken',1]],'Confirmer le grammage de salade.'),
  make('hamb','Hamburger',b10,'reg','paperReg',[...regBase,['beef10',1]],'Confirmer les doses et la présence locale d’oignons réhydratés.'),
  make('doubleches','Double Cheeseburger',b10,'reg','paperReg',[...regBase,['cheddar',1],['beef10',1],['cheddar',1],['beef10',1]],'Confirmer les doses, le cornichon et les oignons réhydratés.'),
  make('filet','Filet-O-Fish',fishEgg,'reg',null,[['tartar',1],['fish',1],['halfCheddar',1]],'Confirmer l’instruction de chauffe/vapeur du pain.'),
  make('cbo','CBO',chicken,'cboBun','paperCbo',[['cboSauce',2],['friedOnion',null,'bottom','grams'],salad,['bacon',2],['cheddar',1],['cboPatty',1]],'Confirmer les grammages.'),
  make('royalcheese','Royal Cheese',b4,'royal','paperRoyal',[...royal,['cheddar',1],['beef4',1],['cheddar',1]],'Confirmer les doses et les oignons.'),
  make('doublebacon','Double Cheese Bacon',b10,'reg','paperReg',[...regBase,['cheddar',1],['bacon',2],['beef10',1],['cheddar',1],['beef10',1]],'Confirmer les doses, le cornichon et les oignons réhydratés.'),
  make('royaldeluxe','Royal Deluxe',b4,'royal','paperRoyal',[['deluxe',2],onions,salad,['tomato',1],['cheddar',1],['beef4',1]],'Confirmer les grammages.'),
  make('tasty1','Big Tasty 1V',b4,'arch','paperTasty',[...tastyBase.slice(0,-1),['emmental',1,'bottom','piece','needs_verification'],['beef4',1],['emmental',1,'bottom','piece','needs_verification']],'Confirmer les grammages et la variété de fromage blanc sur le panneau.'),
  make('royalbacon','Royal Bacon',b4,'royal','paperRoyal',[...royal,['bacon',2],['beef4',1],['cheddar',1]],'Confirmer les doses et les oignons.'),
  make('280','280 Original',b3,'280bun','paper280',[['ketchup',null],['280sauce',1,'bottom','application','needs_verification'],onions,['tomato',2],['cheddar',2],['beef3',1],['emmental',1]],'Confirmer le nom exact de la sauce, le ketchup et les grammages.'),
  make('dealbeef','Deal Bœuf',b10,'reg','paperReg',[...deal,['beef10',1],['cheddar',1],['beef10',1]],'Confirmer les doses de ketchup et de Ranch.'),
  make('dealchicken','Deal Chicken',chicken,'reg','paperReg',[...deal,['dealPatty',2,'bottom','piece','needs_verification']],'Deux pièces sont dessinées sur le panneau. Confirmer le nombre et les doses de ketchup et de Ranch.'),
  make('mcfish','McFish / Ketchup',fishEgg,'reg',null,[['ketchup',null],['fish',1]],'Confirmer la dose de ketchup.'),
  make('dealfish','Deal Poisson',fishEgg,'reg','paperReg',[...deal,['tomato',1],['fish',1]],'Confirmer les doses de ketchup et de Ranch.'),
  make('tasty2','Big Tasty 2V',b4,'arch','paperTasty',[...tastyBase.slice(0,-1),['emmental',1,'bottom','piece','needs_verification'],['beef4',2],['emmental',1,'bottom','piece','needs_verification']],'Confirmer les grammages et le fromage. Deux tranches visibles sur le panneau, trois tranches de cheddar blanc indiquées au catalogue national.'),
  make('extreme1','McExtreme 1V',b3,'arch','paperExtreme',[['extreme',1,'top'],...extremeBase],'Confirmer les grammages.'),
  make('extreme2','McExtreme 2V',b3,'arch','paperExtreme',[['extreme',1,'top'],...extremeBase,['beef3',1]],'Confirmer les grammages.'),
  make('doublefilet','Double Filet-O-Fish',fishEgg,'reg',null,[['tartar',1],['fish',1],['cheddar',1],['fish',1]],'Confirmer la chauffe du pain.'),
  make('fishny','Fish New York',fishEgg,'royal','paperFish',fishNy,'Confirmer le nom du duo de sauces, la dose de moutarde et les grammages.'),
  make('fishny2','Double Fish New York',fishEgg,'royal','paperFish',[...fishNy,['fish',1]],'Confirmer le nom du duo de sauces, la dose de moutarde et les grammages.'),
  make('eggches','Egg & Cheese McMuffin',fishEgg,'muffin',null,[['butter',null],['egg',1],['cheddar',1]],'Confirmer le beurre. Le panneau indique une base beurrée.'),
  make('eggbacon','Egg & Bacon McMuffin',fishEgg,'muffin',null,[['butter',null],['bacon',2],['egg',1],['cheddar',1]],'Confirmer le beurre. Le panneau indique une base beurrée.'),
  make('share','Boîte à partager 10 + 4',chicken,null,'service',[['nugget',10,'tray'],['delight',4,'tray']],'Le catalogue France prévoit aussi trois sauces au choix. Leur remise annexe est à confirmer localement.',photo + ' et catalogue France'),
];
export const nationalOnly = ['Croque McDo','Veggie McPlant Nuggets','McWrap Veggie','McWrap New York & Poulet Bacon','P’tit Wrap Ranch','P’tit Wrap Ranch Veggie','Chicken McNuggets et boîte de 20'];
