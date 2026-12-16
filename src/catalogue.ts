export const tabs = ['Pain', 'Sauces', 'Garnitures', 'Protéines'] as const;
export type Tab = typeof tabs[number] | 'Emballage';
export type Target = 'bottom' | 'middle' | 'top' | 'tray';
export const breadSections = (bread: string | null): Target[] => bread?.startsWith('wrap') ? ['tray'] : bread ? ['top','bottom'] : ['tray'];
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
  bread('wrapSmall', 'Galette P’tit Wrap'), bread('wrapLarge', 'Grande galette McWrap'),
  bread('onionBun', 'Pain oignons & fromage'), bread('croqueBun', 'Pain Croque'),
  sauce('ketchup', 'Ketchup', 'كاتشب'), sauce('mustard', 'Moutarde', 'خردل'), sauce('ranch', 'Ranch', 'رانش'),
  sauce('macSauce', 'Sauce Big Mac'), sauce('chickenSauce', 'Sauce McChicken'), sauce('deluxe', 'Sauce Deluxe'),
  sauce('tasty', 'Sauce Big Tasty'), sauce('cboSauce', 'Sauce CBO'), sauce('filetSauce', 'Sauce Filet'),
  sauce('extreme', 'Sauce McExtreme'),
  sauce('beaufortSauce','Sauce Beaufort'),
  sauce('cheddarSauce','Sauce cheddar fondu'), sauce('mayo','Mayonnaise'),
  sauce('mapleSauce','Sauce Maple'), sauce('archSauce','Sauce Big Arch'),
  garnish('lettuce', 'Salade Mac', 'خسّ'), garnish('batavia', 'Salade Batavia', 'خس', 'lettuce'), garnish('onion', 'Oignons', 'بصل', 'onion'),
  garnish('friedOnion', 'Oignons frits', 'بصل مقلي مقرمش'),
  garnish('pickles', 'Cornichons', 'مخلل خيار'), garnish('cheddar', 'Cheddar', 'جبنة شيدر'),
  garnish('gouda', 'Gouda', 'جبنة غودا'),
  garnish('emmental', 'Emmental'), garnish('tomato', 'Tomate', 'بندورة'),
  garnish('bacon', 'Bacon'), garnish('egg', 'Œuf', 'بيضة'), garnish('butter', 'Beurre', 'زبدة'),
  garnish('raclette','Raclette (campagne)'), garnish('beaufort','Beaufort (campagne)'),
  garnish('redOnionPickles','Pickles d’oignons rouges'),
  garnish('jalapeno','Jalapeños'), garnish('ham','Jambon'), garnish('longBacon','Long bacon',undefined,'bacon'),
  protein('beef10', 'Steak 10:1', 'Bœuf 10:1 · gauche', 'beef'),
  protein('beef4', 'Steak 4:1', 'Bœuf 4:1 · milieu', 'beef'),
  protein('beef3', 'Steak 3:1', 'Bœuf 3:1 · droite', 'beef'),
  protein('mcChicken', 'Poulet McChicken', 'Poulet', 'chicken'), protein('dealPatty', 'Poulet McDeal', 'Poulet', 'chicken'),
  protein('cboPatty', 'Poulet CBO', 'Poulet', 'chicken'), protein('nugget', 'Chicken McNugget', 'Poulet'),
  protein('delight', 'Chicken Delight', 'Poulet'), protein('fish', 'Filet de poisson pané', 'Poisson'),
  protein('veggieNugget', 'Veggie McPlant Nugget', 'Veggie', 'nugget'),
  protein('potatoPancake','Galette de pomme de terre','Campagnes','nugget'),
  protein('ptitChicken','Poulet P’tit Chicken','Poulet','chicken'),
  protein('wrapChicken','Croustillant poulet McWrap','Poulet','delight'),
  pack('paperReg', 'Papier Reg'), pack('paperRoyal', 'Papier Royal'), pack('paperTasty', 'Papier Big Tasty'),
  pack('paperCbo', 'Papier CBO'), pack('paper280', 'Papier 280'), pack('paperExtreme', 'Papier McExtreme'),
  pack('paperFish', 'Papier poisson'), pack('paperMuffin', 'Papier muffin'),
  pack('boxMac', 'Boîte Big Mac', 'box'), pack('boxShare', 'Boîte à emporter', 'box'), pack('trayShare', 'Bol sur place', 'bowl'),
];
export const items = Object.fromEntries(ingredients.map(i => [i.id, i]));
export const targetNames: Record<Target, string> = {bottom:'Talon (bas)', middle:'Pain intermédiaire', top:'Couronne (haut)', tray:'Galette / barquette'};
export type Step = {ingredientId: string; quantity: number | null; target: Target | null; sequence: number;
  measurement: Measure; verificationStatus: 'verified' | 'needs_verification'};
export type Recipe = {id: string; name: string; category: string; breadType: string | null; steps: Step[];
  packaging: string | 'service' | null; source: string; needsVerification: boolean; notes: string};
type Row = [string, number | null, (Target | null)?, Measure?, 'needs_verification'?];
const photo = 'Panneaux photographiés Grand’Place, sections 1–6';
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
const condiments: Row[] = [['mustard',1],['ketchup',1]];
const regBase: Row[] = [...condiments,['pickles',1]];
const salad: Row = ['lettuce',null,'bottom','grams'];
const onions: Row = ['onion',null,'bottom','grams'];
const deal: Row[] = [['ketchup',1],['ranch',1],salad];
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
  ['mustard',2],['chickenSauce',2],onions,
  ['pickles',2],salad,['tomato',1],['fish',fishCount],['emmental',1],
];
export const recipes: Recipe[] = [
  make('bigmac','Big Mac',b10,'mac','boxMac',[
    // Haut gauche = pain intermédiaire posé sur la couronne dès le départ.
    ['macSauce',1,'top'],['lettuce',null,'top','grams'],['pickles',2,'top'],['beef10',1,'top'],
    // Bas droite = talon avec cheddar au lieu des cornichons.
    ['macSauce',1,'bottom'],['lettuce',null,'bottom','grams'],['cheddar',1,'bottom'],['beef10',1,'bottom'],
  ],'Correction utilisateur : pas d’oignons dans le Big Mac. Haut = couronne + intermédiaire, bas = talon. Le jeu valide seulement les ingrédients et leurs doses totales, sans contrôler leur emplacement ni leur ordre. Grammage de salade à confirmer.'),
  make('ches','Cheeseburger',b10,'reg','paperReg',[...regBase,['cheddar',1],['beef10',1]],'Sauces Ketchup x1 et Moutarde x1 sur le panneau ; le steak 10:1 est représenté avec ses oignons de cuisson, non ajoutés séparément sur la table.'),
  make('bigmacbacon','Big Mac Bacon','Campagnes','mac',null,[
    ['macSauce',1,'top'],['lettuce',null,'top','grams'],['pickles',2,'top'],
    ['bacon',2,'top'],['beef10',1,'top'],
    ['macSauce',1,'bottom'],['lettuce',null,'bottom','grams'],['cheddar',1,'bottom'],['beef10',1,'bottom'],
  ],'Affiche PROMO Big Mac Bacon : base Big Mac, bacon x2 ajouté. Aucun oignon ajouté séparément selon consigne explicite de l’équipier.','Affiche Promo, IMG_6868'),
  make('mcchicken','McChicken',chicken,'royal',null,[['chickenSauce',2],salad,['mcChicken',1]],'Confirmer le grammage de salade.'),
  make('hamb','Hamburger',b10,'reg','paperReg',[...regBase,['beef10',1]],'Sauces Ketchup x1 et Moutarde x1 sur le panneau ; le steak 10:1 est représenté avec ses oignons de cuisson, non ajoutés séparément sur la table.'),
  make('doubleches','Double Cheeseburger',b10,'reg','paperReg',[...condiments,['pickles',2],['cheddar',1],['beef10',1],['cheddar',1],['beef10',1]],'Cornichons x2 confirmés par l’équipier et sur le panneau ; sauce Ketchup x1, Moutarde x1 ; oignons de cuisson déjà sur les steaks 10:1.'),
  make('filet','Filet-O-Fish',fishEgg,'reg',null,[['filetSauce',1],['fish',1],['cheddar',0.5]],'Sauce Filet confirmée par l’équipier. Demi-tranche de cheddar (0,5) d’après le panneau ; vérifier le chauffage du pain.'),
  make('ptitchicken','P’tit Chicken',chicken,'reg',null,[
    ['chickenSauce',1],['lettuce',null,'bottom','grams'],['ptitChicken',1],
  ],'Panneau 4 : poulet P’tit Chicken x1, salade Mac ≈14 g, Sauce McChicken x1 (10 ml).','Panneau 4, IMG_6867'),
  make('cbo','CBO',chicken,'cboBun','paperCbo',[['cboSauce',2],['friedOnion',null,'bottom','grams'],salad,['bacon',2],['cheddar',1],['cboPatty',1]],'Confirmer les grammages.'),
  make('royalcheese','Royal Cheese',b4,'royal','paperRoyal',[...royal,['cheddar',1],['beef4',1],['cheddar',1]],'Panneau Royal : ketchup x1 (15 ml), moutarde x1 (0,7 ml), cornichons x2, oignons ≈7 g.'),
  make('doublebacon','Double Cheese Bacon',b10,'reg','paperReg',[...condiments,['pickles',2],['cheddar',1],['bacon',2],['beef10',1],['cheddar',1],['beef10',1]],'Cornichons x2 confirmés par l’équipier et sur le panneau ; sauce Ketchup x1, Moutarde x1 ; oignons de cuisson déjà sur les steaks 10:1.'),
  make('royaldeluxe','Royal Deluxe',b4,'royal','paperRoyal',[['deluxe',2],onions,salad,['tomato',1],['cheddar',1],['beef4',1]],'Confirmer les grammages.'),
  make('tasty1','Big Tasty 1V',b4,'arch','paperTasty',bigTasty(1),'Emmental confirmé par l’équipier ; grammages à confirmer. Même garniture que Big Tasty 2V, viande seule change.'),
  make('royalbacon','Royal Bacon',b4,'royal','paperRoyal',[...royal,['bacon',2],['beef4',1],['cheddar',1]],'Panneau Royal : ketchup x1 (15 ml), moutarde x1 (0,7 ml), cornichons x2, oignons ≈7 g.'),
  make('280','280 Original',b3,'280bun','paper280',[['ketchup',1],['chickenSauce',1],onions,['tomato',2],['cheddar',2],['beef3',1],['emmental',1]],'Sauce McChicken x1 et Ketchup x1 (10 ml) sur panneau ; oignons ≈7 g, grammes non notés pour éviter les erreurs.'),
  make('bigarch','Big Arch','Bœuf 4:1','arch',null,[
    ['archSauce',1,'top'],['onion',null,'top','grams'],['lettuce',null,'top','grams'],
    ['pickles',3,'top'],['emmental',3,'bottom'],['beef4',2,'bottom'],
    ['friedOnion',null,'bottom','grams'],['archSauce',1,'bottom'],
  ],'Affiche PROMO : 2 steaks 4:1, 3 tranches « cheddar blanc » (rapprochées d’Emmental selon correction de l’équipier), 3 cornichons, salade Mac, oignons et oignons frits, Sauce Big Arch 20 ml sur les deux faces. Confirmation fromage à faire au poste.','Affiche Promo Big Arch, IMG_6868 et source officielle McDonald’s France'),
  make('dealbeef','Deal Bœuf',b10,'reg','paperReg',[...deal,['beef10',1],['cheddar',1],['beef10',1]],'Panneau Deal : ketchup x1 (10 ml), Ranch (un dépôt ≈7 g), salade Mac et protéines ; vérifier le grammage.'),
  make('dealchicken','Deal Chicken',chicken,'reg','paperReg',[...deal,['dealPatty',2]],'Deux pièces confirmées sur panneau 4 ; ketchup x1 (10 ml), Ranch x1 (≈7 g), salade Mac ≈14 g.'),
  make('mcfish','McFish Ketchup',fishEgg,'reg',null,[['ketchup',1],['fish',1]],'Panneau 6 : ketchup 15 ml, filet x1.',photo),
  make('mcfishmayo','McFish Mayo',fishEgg,'reg',null,[['mayo',1],['fish',1]],'Panneau 6 : Mayo x1, ou variante ketchup ; doseuse McChicken (1/3 oz) indiquée.','Panneau 6, IMG_6863'),
  make('dealfish','Deal Poisson',fishEgg,'reg','paperReg',[...deal,['tomato',1],['fish',1]],'Panneau Deal : ketchup x1 (10 ml), Ranch (un dépôt ≈7 g), salade Mac et protéines ; vérifier le grammage.'),
  make('tasty2','Big Tasty 2V',b4,'arch','paperTasty',bigTasty(2),'Emmental confirmé par l’équipier ; grammages à confirmer. Même garniture que Big Tasty 1V, viande seule change.'),
  make('extreme1','McExtreme 1V',b3,'arch','paperExtreme',mcExtreme(1),'Même garniture que McExtreme 2V, steak x1 ; confirmer les grammages.'),
  make('extreme2','McExtreme 2V',b3,'arch','paperExtreme',mcExtreme(2),'Même garniture que McExtreme 1V, steak x2 ; confirmer les grammages.'),
  make('doublefilet','Double Filet-O-Fish',fishEgg,'reg',null,[['filetSauce',1],['fish',1],['cheddar',1],['fish',1]],'Sauce Filet confirmée par l’équipier ; confirmer le dosage et la chauffe du pain.'),
  make('fishny','Fish New York',fishEgg,'royal','paperFish',fishNy(1),'Panneau 6 : McChicken x2 et moutarde x2 au doseur, tomates x1, cornichons x2 ; 7 g oignons, salade ≈14 g. Fromage pâle rapproché d’Emmental (à confirmer).'),
  make('fishny2','Double Fish New York',fishEgg,'royal','paperFish',fishNy(2),'Panneau 6 : McChicken x2 et moutarde x2 au doseur, tomates x1, cornichons x2 ; 7 g oignons, salade ≈14 g. Fromage pâle rapproché d’Emmental (à confirmer).'),
  make('eggches','Egg & Cheese McMuffin',fishEgg,'muffin',null,[['butter',null],['egg',1],['cheddar',1]],'Confirmer le beurre. Le panneau indique une base beurrée.'),
  make('eggbacon','Egg & Bacon McMuffin',fishEgg,'muffin',null,[['butter',null],['bacon',2],['egg',1],['cheddar',1]],'Confirmer le beurre. Le panneau indique une base beurrée.'),
  make('share','Boîte à partager 10 + 4',chicken,null,'service',[['nugget',10,'tray'],['delight',4,'tray']],'Le catalogue France prévoit aussi trois sauces au choix. Leur remise annexe est à confirmer localement.',photo + ' et catalogue France'),

  // WRAPS photographed on board 5 (IMG_6867). The 'New York' P'tit
  // variation is made on the CBO dispenser in the board's sauce section.
  // Quantities in grams are display hints unless independently checked by operator.
  make('ptitwrapranch','P’tit Wrap Poulet Ranch','Wraps','wrapSmall',null,[
    ['ranch',null,'tray','application','needs_verification'],['friedOnion',null,'tray','grams'],
    ['lettuce',null,'tray','grams'],['cheddar',0.5,'tray'],['ptitChicken',1,'tray'],
  ],'Panneau 5 : demi-cheddar, salade Mac ≈12,5 g, oignons frits ≈3 g, poulet P’tit Wrap x1. Ranch : quantité à confirmer.','Panneau 5, IMG_6867'),
  make('ptitwrapny','P’tit Wrap Poulet New York','Wraps','wrapSmall',null,[
    ['cboSauce',1,'tray'],['friedOnion',null,'tray','grams'],
    ['lettuce',null,'tray','grams'],['cheddar',0.5,'tray'],['ptitChicken',1,'tray'],
  ],'Panneau 5 : inscription « New York », doseuse CBO x1 (10 ml). Confirmer si sauce New York et sauce CBO sont strictement identiques.','Panneau 5, IMG_6867'),
  make('mcwrapnybacon','McWrap New York & Poulet Bacon','Wraps','wrapLarge',null,[
    ['cboSauce',2,'tray'],['batavia',null,'tray','grams'],
    ['tomato',2,'tray'],['cheddar',1,'tray'],['bacon',2,'tray'],['wrapChicken',2,'tray'],
  ],'Panneau 5 : deux pièces de poulet pané, bacon x2, cheddar x1, tomates x2, Batavia ≈12 g, doseuse CBO x2. Confirmer le nom commercial de la sauce.','Panneau 5, IMG_6867'),
  make('mcwrapveggie','McWrap Veggie','Wraps','wrapLarge',null,[
    ['cboSauce',2,'tray'],['friedOnion',null,'tray','grams'],
    ['batavia',null,'tray','grams'],['tomato',2,'tray'],['cheddar',1,'tray'],['veggieNugget',4,'tray'],
  ],'Panneau 5 : 4 pièces veggie dessinées, cheddar, 2 tomates, Batavia ≈12 g, oignons frits ≈3 g, doseuse CBO x2.','Panneau 5, IMG_6867'),
  make('ptitwrapranchveggie','P’tit Wrap Veggie Ranch','Wraps','wrapSmall',null,[
    ['ranch',null,'tray','application','needs_verification'],['friedOnion',null,'tray','grams'],
    ['lettuce',null,'tray','grams'],['cheddar',0.5,'tray'],['veggieNugget',2,'tray'],
  ],'Panneau 5 : veggie x2, demi-cheddar, salade Mac ≈12,5 g, oignons frits ≈3 g, Ranch (dose à confirmer).','Panneau 5, IMG_6867'),
  make('ptitwrapnyveggie','P’tit Wrap Veggie New York','Wraps','wrapSmall',null,[
    ['cboSauce',1,'tray'],['friedOnion',null,'tray','grams'],
    ['lettuce',null,'tray','grams'],['cheddar',0.5,'tray'],['veggieNugget',2,'tray'],
  ],'Panneau 5 : sauce « New York » avec doseuse CBO x1, veggie x2, demi-cheddar, salade Mac et oignons frits. Confirmer l’identité de la sauce.','Panneau 5, IMG_6867'),
  // Autres produits de montage / comptage réguliers.
  make('croque','Croque McDo','Autres','croqueBun',null,[
    ['ham',null,'bottom','piece','needs_verification'],['emmental',null,'bottom','piece','needs_verification'],
  ],'Le fromage et les quantités exactes doivent être vérifiés au poste : composition indicative.'),
  make('nuggets20','Boîte 20 Chicken McNuggets','Autres',null,null,[['nugget',20,'tray']],
    'Comptage uniquement ; pas de contrôle du papier.'),
  make('veggie9','9 Veggie McPlant Nuggets','Autres',null,null,[['veggieNugget',9,'tray']],
    'Variante de comptage pour l’entraînement : disponibilité du format x9 à confirmer localement.'),
  // Campagnes présentes sur les deux panneaux photographiés, ajoutées séparément des classiques.
  make('chickenraclette','Chicken Raclette','Campagnes','onionBun',null,[
    ['beaufortSauce',1,'top'],['cboPatty',1,'bottom','piece','needs_verification'],
    ['raclette',2,'bottom'],['bacon',2,'bottom'],['pickles',2,'bottom'],
    ['friedOnion',null,'bottom','grams'],['beaufortSauce',1,'bottom'],
  ],'Croquez la France / panneau. Vérifier l’emplacement précis de la sauce et le poids des oignons.'),
  make('beefbeaufort','Beef Beaufort','Campagnes','onionBun',null,[
    ['beaufortSauce',1,'top'],['beef4',1,'bottom','piece','needs_verification'],
    ['potatoPancake',1,'bottom'],['beaufort',1,'bottom'],['redOnionPickles',null,'bottom','piece','needs_verification'],
    ['friedOnion',null,'bottom','grams'],['beaufortSauce',1,'bottom'],
  ],'Photo : steak type 4:1 à confirmer, quantité de pickles oignons rouges à confirmer.'),
  make('duofromager','Duo Fromager','Campagnes','reg',null,[
    ['beef10',1,'bottom'],['raclette',1,'bottom'],['friedOnion',null,'bottom','grams'],['beaufortSauce',1,'bottom'],
  ],'Recette régionale : doses sauce et oignons à confirmer.'),
  // Campagnes photographiées sur les affiches Santa (IMG_6864 / IMG_6869).
  // 1V/2V and 1P/2P are derived from the one/two protein variants shown.
  make('beefsanta1','Beef Santa 1V','Campagnes','arch',null,[
    ['mapleSauce',1,'top'],['emmental',3,'bottom'],['beef4',1,'bottom'],
    ['longBacon',2,'bottom'],['tomato',2,'bottom'],['lettuce',null,'bottom','grams'],
    ['friedOnion',null,'bottom','grams'],['mapleSauce',1,'bottom'],
  ],'Panneau Santa : 3 tranches claires visibles (équivalence Emmental à confirmer), 1 steak 4:1, long bacon, tomate x2, salade Mac ≈28 g, oignons frits ≈3 g, sauce Maple x2.','Campagnes Santa, IMG_6864'),
  make('beefsanta2','Beef Santa 2V','Campagnes','arch',null,[
    ['mapleSauce',1,'top'],['emmental',3,'bottom'],['beef4',2,'bottom'],
    ['longBacon',2,'bottom'],['tomato',2,'bottom'],['lettuce',null,'bottom','grams'],
    ['friedOnion',null,'bottom','grams'],['mapleSauce',1,'bottom'],
  ],'Beef Santa 2V : même base que 1V, un steak 4:1 supplémentaire. Fromage clair et grammes à confirmer.','Campagnes Santa, IMG_6864'),
  make('chickensanta1','Chicken Santa 1P','Campagnes','arch',null,[
    ['mapleSauce',1,'top'],['emmental',3,'bottom'],['cboPatty',1,'bottom'],
    ['tomato',2,'bottom'],['lettuce',null,'bottom','grams'],
    ['friedOnion',null,'bottom','grams'],['mapleSauce',1,'bottom'],
  ],'Panneau Santa : poulet CBO x1, fromage clair (3 tranches apparentes), tomate x2, salade Mac ≈28 g, oignons frits ≈3 g, sauce Maple x2.','Campagnes Santa, IMG_6864'),
  make('chickensanta2','Chicken Santa 2P','Campagnes','arch',null,[
    ['mapleSauce',1,'top'],['emmental',3,'bottom'],['cboPatty',2,'bottom'],
    ['tomato',2,'bottom'],['lettuce',null,'bottom','grams'],
    ['friedOnion',null,'bottom','grams'],['mapleSauce',1,'bottom'],
  ],'Chicken Santa 2P : même base que 1P, une pièce de poulet CBO supplémentaire. Fromage clair à confirmer.','Campagnes Santa, IMG_6864'),
  make('ultracheddar1','McExtreme Ultra Cheddar Jalapeño 1V','Campagnes','arch',null,[
    ['cheddarSauce',1,'top'],['friedOnion',null,'bottom','grams'],['jalapeno',5,'bottom'],
    ['bacon',2,'bottom'],['cheddar',2,'bottom'],['beef3',1,'bottom'],
    ['cheddarSauce',1,'bottom'],
  ],'Campagne Ultra Cheddar : sauce cheddar x2, jalapeños x5, bacon x2, cheddar x2 sur 1V et x3 sur 2V selon affiche ; oignons frits ≈9 g.'),
  make('ultracheddar2','McExtreme Ultra Cheddar Jalapeño 2V','Campagnes','arch',null,[
    ['cheddarSauce',1,'top'],['friedOnion',null,'bottom','grams'],['jalapeno',5,'bottom'],
    ['bacon',2,'bottom'],['cheddar',3,'bottom'],['beef3',2,'bottom'],
    ['cheddarSauce',1,'bottom'],
  ],'Campagne Ultra Cheddar : steak 3:1 x2, sauce cheddar x2, jalapeños x5, bacon x2 et cheddar x3 selon affiche ; oignons frits ≈9 g.')
];
export const nationalOnly = [
  'Nagi Bao (3 variantes) : supprimés de la rotation, car aucune des 8 nouvelles photos ne montre ces recettes ; les réintégrer uniquement avec une fiche vérifiée.',
  'Croque McDo, nuggets et autres formats hors panneaux : composition et disponibilité à confirmer.',
  'Big Arch : la fiche promo emploie « cheddar blanc » ; correspondance avec Emmental à confirmer.',
];
