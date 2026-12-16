import { useEffect, useState } from 'react';
import { Food } from './Food';
import { breadSections, ingredients, items, recipes, tabs, targetNames } from './catalogue';
import type { Ingredient, Measure, Recipe, Tab, Target } from './catalogue';
import { grade, latest, newBoard, newHistory, nextReview, pending, record, units } from './game';
import type { Board, History, Issue, Mode, Placement } from './game';
import { LibraryPanel, StatsPanel } from './Panels';

const modes: Record<Mode, string> = {guided:'Guidé', memory:'Mémoire', rush:'Rush', review:'À retravailler'};
const progressKey = 'shift.atelier.v1';
const changedRecipesV4 = new Set(['bigmac']);
const changedRecipesV5 = new Set(['bigmac']);
const changedRecipesV6 = new Set([
  'mcfish','mcfishmayo','fishny','fishny2','280','dealchicken',
  'ptitwrapranch','ptitwrapny','ptitwrapranchveggie','ptitwrapnyveggie',
  'mcwrapnybacon','mcwrapveggie','ultracheddar1','ultracheddar2',
  'bigarch','bigmacbacon','beefsanta1','beefsanta2',
  'chickensanta1','chickensanta2','ptitchicken',
]);
// Built-in recipes changed across versions. Personal edits are backed up.
// These built-in recipes changed in V3. Personal edits to these exact recipes
// are backed up before the corrected catalogue takes precedence.
const changedRecipesV3 = new Set([
  'bigmac','ches','hamb','doubleches','doublebacon','filet','doublefilet',
  'royalcheese','royalbacon','royaldeluxe','tasty1','tasty2','extreme1','extreme2',
  '280','fishny','fishny2',
]);
type Station = {version:number; history:History; edited:Record<string,Recipe>; order:string[]; arabic:boolean};
const fresh = (): Station => ({version:6,history:newHistory(),edited:{},order:recipes.map(r=>r.id),arabic:false});
function restore(): Station {
  try {
    const saved = localStorage.getItem(progressKey);
    if (!saved) return fresh();
    const old = {...fresh(), ...JSON.parse(saved)} as Station;
    // Back up an earlier user's progress and manual edits before reconciling the
    // catalogue. This avoids silently losing custom recipes on an app update.
    if (old.version < 3 && !localStorage.getItem('shift.atelier.v2.backup')) {
      try { localStorage.setItem('shift.atelier.v2.backup',saved); } catch { /* storage may be full */ }
    }
    const attempts = (old.history?.attempts ?? [])
      .filter(attempt => {
        if (old.version < 5 && attempt.recipe === 'bigmac') return false;
        if (old.version < 5 && (attempt.issues ?? []).some(issue =>
          issue.code === 'placement' || (issue.code === 'quantity' && / · (Talon|Couronne|Pain intermédiaire)/.test(issue.text))
        )) return false;
        return true;
      })
      .map(attempt => ({...attempt,
        // Do not force earlier successful products back into the queue; the
        // employee explicitly wants repetitions only for failed products.
        // Remove obsolete checks against retired catalogue components.
        issues: (attempt.issues ?? []).filter(issue => issue.code !== 'sequence' && issue.code !== 'packaging' && issue.code !== 'placement' &&
          !(old.version < 3 && ['rawOnion','choppedOnion','whiteCheddar','halfCheddar','fishSauce','280sauce','tartar'].includes(issue.id))),
      }));
    // Edited recipes for changed products are saved in the versioned backup.
    // The new authoritative catalogue takes precedence over obsolete ingredient IDs.
    const editedV3 = old.version < 3
      ? Object.fromEntries(Object.entries(old.edited ?? {}).filter(([id]) => !changedRecipesV3.has(id))) as Record<string,Recipe>
      : (old.edited ?? {});
    const edited = old.version < 4
      ? Object.fromEntries(Object.entries(editedV3).filter(([id]) => !changedRecipesV4.has(id))) as Record<string,Recipe>
      : editedV3;
    const editedV5 = old.version < 5
      ? Object.fromEntries(Object.entries(edited).filter(([id]) => !changedRecipesV5.has(id))) as Record<string,Recipe>
      : edited;
    // With a corrected recipe, an old 'success' must not count as mastery of the
    // new recipe. Keep the complete previous session in a backup before
    // invalidating only affected attempts (the rest of the user's work stays).
    if (old.version < 6 && !localStorage.getItem('shift.atelier.v5.backup')) {
      try {localStorage.setItem('shift.atelier.v5.backup',saved);} catch { /* optional backup */ }
    }
    const editedV6 = old.version < 6
      ? Object.fromEntries(Object.entries(editedV5).filter(([id]) => !changedRecipesV6.has(id))) as Record<string,Recipe>
      : editedV5;
    const attemptsV6 = old.version < 6
      ? attempts.filter(attempt => !changedRecipesV6.has(attempt.recipe))
      : attempts;
    const correctedHistory = {...old.history, attempts:attemptsV6, reviewQueue: old.version < 6 ? [] : (old.history.reviewQueue || [])};
    if (old.version < 4 && !localStorage.getItem('shift.atelier.v3.backup')) {
      try {localStorage.setItem('shift.atelier.v3.backup',saved);} catch { /* optional backup */ }
    }
    if (old.version < 5 && !localStorage.getItem('shift.atelier.v4.backup')) {
      try {localStorage.setItem('shift.atelier.v4.backup',saved);} catch { /* optional backup */ }
    }
    const defaultIds = recipes.map(r=>r.id);
    // Add new wraps and campaigns after the existing progression.
    const order = [...new Set([...(old.order ?? []).filter(id=>defaultIds.includes(id)), ...defaultIds])];
    return {...old, version:6, order, edited:editedV6, history: nextReview(correctedHistory,order)};
  } catch { return fresh(); }
}
type Receipt = {recipe:Recipe; issues:Issue[]; number:number};

export function App() {
  const [station,setStation] = useState<Station>(restore);
  const [mode,setMode] = useState<Mode>('guided');
  const [board,setBoard] = useState<Board>(newBoard);
  const [undo,setUndo] = useState<Board[]>([]);
  const [tab,setTab] = useState<Tab>('Pain');
  const [selected,setSelected] = useState<string|null>(null);
  const [quantity,setQuantity] = useState(1);
  const [measure,setMeasure] = useState<Measure>('piece');
  const [detail,setDetail] = useState<Target|null>(null);
  const [hint,setHint] = useState(false);
  const [showQuantities,setShowQuantities] = useState(false);
  const [practice,setPractice] = useState<string|null>(null);
  const [receipt,setReceipt] = useState<Receipt|null>(null);
  const [panel,setPanel] = useState<'library'|'stats'|null>(null);
  const [timed,setTimed] = useState(false);
  const [started,setStarted] = useState<number|null>(null);
  const [seconds,setSeconds] = useState(90);
  const [notice,setNotice] = useState('');
  const [storageFailed,setStorageFailed] = useState(false);

  const all = station.order.map(id=>station.edited[id] ?? recipes.find(r=>r.id===id)).filter((r): r is Recipe => Boolean(r));
  const history = station.history;
  const attempts = latest(history);
  const first = all.filter(r=>!attempts.has(r.id));
  const problems = pending(history);
  const queue = mode==='review' ? history.reviewQueue.map(id=>all.find(r=>r.id===id)).filter((r):r is Recipe=>Boolean(r))
    : first;
  const recipe = receipt?.recipe ?? (practice ? all.find(r=>r.id===practice) : queue[0]);
  const orderNumber = receipt?.number ?? history.attempts.length + 1;
  const sharing = recipe?.breadType === null;
  const wrapMode = Boolean(recipe?.breadType?.startsWith('wrap'));
  const trayMode = sharing || wrapMode;
  const targets: Target[] = trayMode ? ['tray'] : breadSections(board.bread || (recipe?.breadType==='mac' ? 'mac' : 'reg'));
  const inFlight = Boolean(recipe && !receipt);
  const completion = Math.round((all.length-first.length) / Math.max(1, all.length) * 100);
  const chose = selected ? items[selected] : null;
  const proteinGroups=sharing ? ['Poulet','Veggie'] : recipe?.category==='Campagnes' ? ['Bœuf','Poulet','Poisson','Veggie','Campagnes'] : ['Bœuf','Poulet','Poisson','Veggie'];
  const seasonalIds = new Set(['beaufortSauce','soySauce','cheddarSauce','mapleSauce','longBacon','raclette','beaufort','redOnionPickles','mixCrudites','jalapeno','potatoPancake','baoChicken']);
  const visibleIngredient = (item:Ingredient) => recipe?.category==='Campagnes' || !seasonalIds.has(item.id);


  useEffect(()=>{
    try { localStorage.setItem(progressKey,JSON.stringify(station)); }
    catch { setStorageFailed(true); }
  },[station]);
  useEffect(()=>{
    if (mode!=='rush' || !timed || !started || receipt) return;
    const update = () => setSeconds(Math.max(0,90 - Math.floor((Date.now()-started)/1000)));
    update();
    const timer = window.setInterval(update,300);
    return ()=>window.clearInterval(timer);
  },[mode,timed,started,receipt]);

  function resetAssembly() {
    setBoard(newBoard()); setUndo([]); setTab('Pain'); setSelected(null); setDetail(null);
    setPractice(null); setReceipt(null); setHint(false); setShowQuantities(false); setStarted(null); setSeconds(90); setTimed(false); setNotice('');
  }
  function resetAll() {
    if (!window.confirm('Tout recommencer comme à la première visite ? Cela effacera la progression, les recettes modifiées, les statistiques et les réglages sur cet appareil.')) return;
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('shift.atelier.')) localStorage.removeItem(key);
      }
      setStorageFailed(false);
    } catch { setStorageFailed(true); }
    setStation(fresh()); setMode('guided'); resetAssembly(); setPanel(null);
    setNotice('Nouvelle partie : aucune progression conservée.');
    window.scrollTo({top:0,behavior:'instant'});
  }
  function changeMode(value: Mode) {
    if (value===mode && !receipt && !practice && (value!=='review' || history.reviewQueue.length)) return;
    resetAssembly();
    setMode(value);
    if (value==='review') setStation(s=>({...s,history:nextReview(s.history,s.order)}));
  }
  function advance() {
    resetAssembly();
    if (mode==='review' || first.length===0) {
      setMode('review');
      setStation(s=>({...s,history:nextReview(s.history,s.order)}));
    }
  }
  function updateBoard(value: Board) {
    setUndo(old=>[...old,board]); setBoard(value); setDetail(null); setNotice('');
    if (mode==='rush' && timed && !started) setStarted(Date.now());
  }
  function undoPlacement() {
    const last = undo.at(-1);
    if (!last || !inFlight) return;
    setBoard(last); setUndo(old=>old.slice(0,-1)); setDetail(null); setNotice('Dernière action annulée.');
  }
  function select(id: string) {
    if (!inFlight) return;
    const item = items[id];
    if (item.tab==='Pain') {
      if (sharing) return;
      if (board.bread===id) {setTab('Sauces'); setNotice(id==='mac' ? 'Le haut à gauche contient déjà l’intermédiaire ; le bas est à droite. Seuls les ingrédients et leurs doses comptent.' : 'Pain déjà choisi.'); return;}
      if (board.placed.length) {
        setNotice('Annule ou retire les couches avant de changer de pain.');
        return;
      }
      updateBoard({...board,bread:id}); setSelected(null); setTab('Sauces');
      setNotice(id==='mac' ? 'À gauche : couronne + intermédiaire déjà ensemble. À droite : talon. Garnis les deux faces, dans le sens qui te convient.' : id.startsWith('wrap') ? 'Galette prête : choisis un ingrédient puis touche la galette.' : 'Pain ouvert : touche un ingrédient, puis sa face de pain.');
    } else {
      setSelected(id); setQuantity(1);
      const knownMeasure = recipe?.steps.find(s=>s.ingredientId===id)?.measurement;
      setMeasure(knownMeasure ?? (item.tab==='Sauces' ? 'application' : 'piece'));
    }
  }
  function canPlace(id:string, target:Target) {
    const item = items[id];
    return inFlight && (trayMode ? target==='tray' : target!=='tray') && (item.tab==='Pain' ? !sharing : (sharing || Boolean(board.bread)));
  }
  function place(id:string,target:Target,at?:{x:number;y:number}) {
    if (!canPlace(id,target)) {
      if (!board.bread && !sharing) setNotice('Choisis d’abord un pain.');
      return;
    }
    const item = items[id];
    if (item.tab==='Pain') {select(id); return;}
    if (board.placed.length >= 100) {setNotice('Retire quelques couches avant d’en ajouter.'); return;}
    const configured = recipe?.steps.find(s=>s.ingredientId===id)?.measurement;
    const defaultMeasure = configured ?? (item.tab==='Sauces' ? 'application' : 'piece');
    const value: Placement = {id,target,quantity:selected===id ? quantity : 1,
      measure:selected===id ? measure : defaultMeasure,...at};
    updateBoard({...board,placed:[...board.placed,value]});
    setNotice(`${item.name} · ${targetNames[target]}`);
  }
  // Big Mac : l'intermédiaire se trouve déjà sur la couronne à gauche.
  // La validation ne demande ni transfert manuel ni bouton de fermeture.
  function submit() {
    if (!recipe || !inFlight) return;
    const issues=grade(recipe,board);
    setReceipt({recipe,issues,number:orderNumber});
    setStation(s=>({...s,history:record(s.history,recipe,issues,mode)}));
  }
  function tile(item:Ingredient) {
    const count = board.placed.filter(p=>p.id===item.id).reduce((n,p)=>n+p.quantity,0);
    return <button key={item.id} type="button" className="tile" aria-pressed={selected===item.id || board.bread===item.id}
      onClick={()=>select(item.id)} disabled={!inFlight} data-item={item.id}>
      <span className="food-thumb"><Food id={item.id}/></span>
      <span>{item.name}{item.id==='mac' && <small className="three-parts-label">3 pièces</small>}</span>
      {item.group?.startsWith('Bœuf') && <small>{item.group.split(' · ')[1]}</small>}
      {station.arabic && item.ar && <small lang="ar" dir="rtl">{item.ar}</small>}
      {count>0 && <span className="badge" aria-label={`Quantité posée ${count}`}>{count}</span>}
    </button>;
  }
  function layerImages(parts:Placement[], sharingZone:boolean) {
    return parts.flatMap((part,index)=>{
      const copies=part.measure==='grams' ? 1 : Math.ceil(Math.min(part.quantity,sharingZone ? 20 : 6));
      return Array.from({length:copies},(_,copy)=>{
        const before=parts.slice(0,index).reduce((n,p)=>n+(p.measure==='grams'?1:Math.min(p.quantity,20)),0);
        const position=before+copy;
        const size=sharingZone?24:part.id==='pickles'?36:part.id==='tomato'?69:part.measure==='application'?69:85;
        const x=sharingZone ? (position%4-1.5)*20 : (part.x ?? 0)*.62+(copy%2?7:-4)+(index%3-1)*3;
        const y=sharingZone ? (Math.floor(position/4)%4-1.5)*16 : (part.y ?? 0)*.62+(copy%2?-4:3)+(index%3-1)*4;
        return <span key={`${index}-${copy}`} className="food-layer placed" style={{width:`${size}%`,transform:`translate(calc(-50% + ${x*100/size}%),calc(-50% + ${y*100/size}%)) rotate(${(position%7-3)*6}deg)`}}>
          <Food id={part.id} halfSlice={part.id==='cheddar' && part.quantity<1}/>
        </span>;
      });
    });
  }
  function zone(target:Target) {
    const parts=board.placed.filter(p=>p.target===target);
    const count=parts.reduce((n,p)=>n+(p.measure==='grams' ? 1 : p.quantity),0);
    const isMacTop=board.bread==='mac' && target==='top';
    const displayTarget=isMacTop ? 'Haut + pain intermédiaire' : wrapMode&&target==='tray' ? 'Galette' : targetNames[target];
    return <div key={target} className={`drop ${target} ${selected && canPlace(selected,target)?'can-tap':''} `}>
      <button type="button" className={`surface ${board.bread || sharing ? 'has-base' : ''}`} aria-label={displayTarget}
        disabled={!inFlight} onClick={()=>selected ? place(selected,target) : setDetail(detail===target ? null : target)}>
        {!board.bread && !sharing && <span className="empty-ring"><Icon name="plus"/></span>}
        {board.bread && <span className="food-layer bun"><Food id={board.bread} half={target} expanded/></span>}
        {isMacTop && <span className="food-layer bun mac-middle-ready"><Food id="mac" half="middle" expanded/></span>}
        {sharing && <span className="food-layer tray-base"><Food id="boxShare"/></span>}
        {layerImages(parts,sharing)}
      </button>
      <button type="button" className="zone-label" disabled={!inFlight} onClick={()=>setDetail(detail===target?null:target)}
        aria-expanded={detail===target}>{displayTarget}{count>0 && ` · ${count}`}</button>
    </div>;
  }
  return <div className="app">
    <header className="masthead">
      <a className="brand" href="./" aria-label="SHIFT Atelier assemblage"><span>SHIFT<span>!</span></span><small>ATELIER ASSEMBLAGE</small></a>
      <div className="header-actions">
        <button className="icon-btn" onClick={()=>setPanel('library')} aria-label="Recettes et réglages"><Icon name="book"/></button>
        <button className="icon-btn" onClick={()=>setPanel('stats')} aria-label="Progression"><Icon name="stats"/></button>
        <button className="reset-all" type="button" onClick={resetAll} title="Effacer la progression et recommencer">↻ Reset</button>
      </div>
    </header>
    <nav className="modes" aria-label="Mode d’entraînement">
      {(Object.keys(modes) as Mode[]).map(value=><button key={value} className={value===mode?'active':''} aria-pressed={mode===value}
        onClick={()=>changeMode(value)} disabled={value==='review' && (first.length>0 || !problems.length) && value!==mode}>{modes[value]}{value==='review' && problems.length>0 ? ` · ${problems.length}` : ''}</button>)}
    </nav>
    <main>
      {recipe ? <>
        <section className="job" aria-label="Commande actuelle">
          <div className="ticket"><div><div className="meta"><span>COMMANDE {String(orderNumber).padStart(2,'0')}</span><span>{recipe.category}</span></div>
            <h1>{recipe.name}</h1></div>
            <div className="cycle"><strong>{all.length-first.length}<span>/{all.length}</span></strong><div role="progressbar" aria-label="Recettes tentées" aria-valuenow={completion} style={{'--progress':`${completion}%`} as React.CSSProperties}/></div>
          </div>
          <div className="station">
            <div className="worktop">
              <div className="worktop-head"><h2>Plan de montage</h2><button className="undo" aria-label="Annuler la dernière action" onClick={undoPlacement} disabled={!undo.length || !inFlight}><Icon name="undo"/></button></div>
              <div className={`board ${board.bread==='mac'?'mac-two-buns':''} ${sharing?'sharing':''} ${wrapMode?'wrap-board':''}`}>
                <div className={`zones zones-${targets.length}`}>{targets.map(zone)}</div>
              </div>
              {board.bread==='mac' && <p className="mac-info">Haut + intermédiaire à gauche · Bas à droite. Aucun ordre ni côté imposé pour le score.</p>}
              <div className="station-note" role="status">{notice || (wrapMode ? 'Sélectionne un ingrédient, puis touche la galette.' : sharing ? 'Sélectionne les pièces puis touche la barquette.' : board.bread ? 'Choisis un ingrédient, puis touche le pain. Seuls ingrédients et quantités sont notés.' : 'Choisis un pain pour commencer.')}</div>
            </div>
          </div>
          {mode==='rush' && <div className="rush"><span>File · {queue.length}</span><span>{queue.slice(1,3).map(r=>r.name).join(' · ')}</span><label><input type="checkbox" checked={timed} onChange={e=>{setTimed(e.target.checked);setStarted(e.target.checked?Date.now():null);setSeconds(90);}}/> {timed ? `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}` : 'Chrono'}</label></div>}
        </section>

        {receipt ? <section className="receipt" aria-live="polite">
          <h2>{receipt.issues.length ? 'À revoir plus tard' : recipe.needsVerification ? 'Montage réussi sur les points vérifiés' : 'Commande réussie'}</h2>
          {receipt.issues.length > 0 && <p className="review-explain">{mode==='review' ? 'Cette recette reviendra au prochain tour de révision.' : 'Cette recette sera ajoutée à « À retravailler ». Elle reviendra après les autres produits, pas tout de suite.'}</p>}
          {([1,2] as const).map(level=>receipt.issues.some(i=>i.level===level) && <div className="error-group" key={level}><h3>Niveau {level} · {level===1?'Ingrédients manquants ou en trop':'Quantités'}</h3>
            <ul>{receipt.issues.filter(i=>i.level===level).map((issue,i)=><li key={i}>{issue.text}</li>)}</ul></div>)}
          {recipe.needsVerification && <p>{recipe.notes || 'Certaines valeurs restent à vérifier.'}</p>}
          <button className="primary" onClick={advance}>{mode==='review'?'Continuer la révision':first.length?'Commande suivante':'Passer aux révisions'}</button>
        </section> : <>
          {detail && <section className="layers"><div><h2>{targetNames[detail]}</h2><button className="link" onClick={()=>setDetail(null)}>Fermer</button></div>
            <ul>{board.placed.map((part,index)=>part.target===detail && <li key={index}><span>{items[part.id].name} · {part.quantity} {units[part.measure]}</span>
              <button onClick={()=>{updateBoard({...board,placed:board.placed.filter((_,i)=>i!==index)});setDetail(detail);}} aria-label={`Retirer ${items[part.id].name}`}>Retirer</button></li>)}</ul></section>}
          <section className="ingredients" aria-label="Ingrédients">
            <div className="ingredient-head"><h2>{sharing?'Comptage':wrapMode?'Montage du wrap':'Ingrédients'}</h2>{mode==='guided' && <button className="link" aria-expanded={hint} onClick={()=>setHint(!hint)}>{hint?'Fermer l’aide':'Voir l’aide'}</button>}</div>
            {hint && mode==='guided' && <div className="hints"><label><input type="checkbox" checked={showQuantities} onChange={e=>setShowQuantities(e.target.checked)}/> Afficher les quantités</label>
              <p>{recipe.breadType ? `${items[recipe.breadType].name}${recipe.breadType==='mac'?' · 3 pièces : talon, intermédiaire, couronne':''}` : 'Préparation sans pain'}</p>
              <ol>{[...new Set(recipe.steps.map(s=>s.ingredientId))].map(id=>{
                const parts=recipe.steps.filter(s=>s.ingredientId===id);
                const verified=parts.every(s=>s.quantity!==null&&s.verificationStatus==='verified');
                const total=parts.reduce((sum,s)=>sum+(s.quantity??0),0);
                return <li key={id}>{items[id].name}{showQuantities ? (verified ? ` · ${total} ${units[parts[0].measurement]}`:' · Quantité à confirmer') : ''}</li>;
              })}</ol>
            </div>}
            <nav className="ingredient-tabs" aria-label="Familles d’ingrédients">
              {(sharing ? tabs.filter(x=>x==='Protéines') : tabs).map(value=><button key={value} aria-pressed={value===(sharing&&tab==='Pain'?'Protéines':tab)} onClick={()=>setTab(value)}>{value}</button>)}
            </nav>
            {chose && <div className="quantity"><span>{chose.name}</span>
              <button aria-label="Réduire la quantité" onClick={()=>setQuantity(Math.max(measure==='grams'?.01:chose.id==='cheddar'?.5:1,quantity===1&&chose.id==='cheddar'&&measure==='piece'?.5:Math.round((quantity-1)*100)/100))}
                disabled={quantity<=(measure==='grams'?.01:chose.id==='cheddar'?.5:1)}>−</button>
              {measure==='grams' ? <label className="gram-input"><input aria-label="Grammes par dépôt" type="number" step=".01" min=".01" max="100" value={quantity}
                onChange={e=>{const value=e.target.valueAsNumber;if(value>0&&value<=100)setQuantity(value);}}/> g</label> : <output>{quantity===.5?'½':quantity} {units[measure]}</output>}
              {chose.id==='cheddar'&&measure==='piece'&&<button type="button" aria-label="Une demi-tranche de Cheddar" title="Une demi-tranche de Cheddar" onClick={()=>setQuantity(.5)}>½</button>}
              <button aria-label="Augmenter la quantité" onClick={()=>setQuantity(Math.min(measure==='grams'?100:30,quantity===.5&&chose.id==='cheddar'&&measure==='piece'?1:Math.round((quantity+1)*100)/100))}>+</button>
              <button className="qty-clear" aria-label="Désélectionner" onClick={()=>setSelected(null)}>×</button></div>}
            {chose && <div className="tap-hint">Touche le pain en haut, ou choisis directement :
              <div className="tap-shortcuts">{targets.map(t=><button type="button" key={t} disabled={!canPlace(chose.id,t)} onClick={()=>place(chose.id,t)}>{recipe.breadType==='mac'&&t==='top'?'Haut + intermédiaire':wrapMode&&t==='tray'?'Galette':targetNames[t]}</button>)}</div>
            </div>}
            <div className="stock">
              {(sharing && tab==='Pain' ? 'Protéines' : tab)==='Protéines' ? proteinGroups.map(group=><div key={group} className="ingredient-group"><h3>{group}</h3><div className="tiles">{ingredients.filter(i=>visibleIngredient(i) && (i.group===group || (group==='Bœuf' && i.group?.startsWith('Bœuf')))).map(i=>tile(i))}</div></div>)
                : <div className="tiles">{ingredients.filter(i=>i.tab===tab && visibleIngredient(i)).map(i=>tile(i))}</div>}
            </div>
          </section>
          <footer className="controls">
            <button className="primary" onClick={submit}>✓ Vérifier le montage</button>
          </footer>
        </>}
      </> : <section className="complete"><h1>{problems.length?'Passe aux révisions':'Tour terminé'}</h1><p>{problems.length?`${problems.length} commande(s) à refaire.`:'Tous les montages évalués sont réussis. Consulte les recettes pour confirmer les valeurs restantes.'}</p>
        <button className="primary" onClick={()=>problems.length?changeMode('review'):setPanel('stats')}>{problems.length?'Réviser les erreurs':'Voir ma progression'}</button>
        {mode==='review' && first.length>0 && <button className="secondary" onClick={()=>changeMode('guided')}>Reprendre le premier tour</button>}</section>}
      {storageFailed && <p className="storage" role="alert">Stockage indisponible. La progression restera dans cet onglet.</p>}
    </main>
    {panel==='stats' && <StatsPanel all={all} history={history} close={()=>setPanel(null)}/>}
    {panel==='library' && <LibraryPanel all={all} arabic={station.arabic} close={()=>setPanel(null)}
      play={id=>{resetAssembly();setMode('guided');setPractice(id);setPanel(null);}}
      toggleArabic={()=>setStation(s=>({...s,arabic:!s.arabic}))}
      move={(id,direction)=>setStation(s=>{const order=[...s.order],from=order.indexOf(id),to=from+direction;
        if(to>=0&&to<order.length) [order[from],order[to]]=[order[to],order[from]];
        return {...s,order};
      })}
      save={edited=>setStation(s=>({...s,edited:{...s.edited,[edited.id]:edited}}))}/>}
  </div>;
}

function Icon({name}: {name:'stats'|'book'|'undo'|'arrow'|'plus'}) {
  const paths = {stats:'M4 19h16M7 15V9m5 6V5m5 10v-4',book:'M12 6v14M3 5c4-1 6-1 9 1 3-2 5-2 9-1v13c-4-1-6-1-9 2-3-3-5-3-9-2z',undo:'M9 10H4m0 0 4-4m-4 4 4 4m-3-4h9a5 5 0 0 1 0 10h-2',arrow:'M5 12h14m-5-5 5 5-5 5',plus:'M12 7v10M7 12h10'};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
