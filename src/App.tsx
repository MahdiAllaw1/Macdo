import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Food } from './Food';
import { ingredients, items, recipes, tabs, targetNames } from './catalogue';
import type { Ingredient, Measure, Recipe, Tab, Target } from './catalogue';
import { expectedPack, grade, latest, newBoard, newHistory, nextReview, pending, record, units } from './game';
import type { Board, History, Issue, Mode, Placement } from './game';
import { LibraryPanel, StatsPanel } from './Panels';

const modes: Record<Mode, string> = {guided:'Guidé', memory:'Mémoire', rush:'Rush', review:'À retravailler'};
const sauceIds = ['ketchup','mustard','ranch'];
const validTargets = ['bottom','middle','top','tray'] as const;
const progressKey = 'shift.atelier.v1';
type Station = {history:History; edited:Record<string,Recipe>; order:string[]; arabic:boolean};
const fresh = (): Station => ({history:newHistory(),edited:{},order:recipes.map(r=>r.id),arabic:false});
function restore(): Station {
  try {
    const saved = localStorage.getItem(progressKey);
    return saved ? {...fresh(),...JSON.parse(saved)} : fresh();
  } catch { return fresh(); }
}
type Drag = {id:string; pointer:number; x:number; y:number; startedX:number; startedY:number; active:boolean; over:string | null};
type Receipt = {recipe:Recipe; issues:Issue[]; number:number};
const emptyDrag = (id:string,event:ReactPointerEvent): Drag => ({
  id,pointer:event.pointerId,x:event.clientX,y:event.clientY,startedX:event.clientX,startedY:event.clientY,active:false,over:null,
});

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
  const [service,setService] = useState<'takeout'|'here'>('takeout');
  const [timed,setTimed] = useState(false);
  const [started,setStarted] = useState<number|null>(null);
  const [seconds,setSeconds] = useState(90);
  const [notice,setNotice] = useState('');
  const [storageFailed,setStorageFailed] = useState(false);
  const [ghost,setGhost] = useState<Drag|null>(null);
  const drag = useRef<Drag|null>(null);
  const suppressClick = useRef(0);
  const trayRef = useRef<HTMLDivElement>(null);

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
  const targets: Target[] = sharing ? ['tray'] : board.bread==='mac' ? ['bottom','middle','top'] : ['bottom','top'];
  const inFlight = Boolean(recipe && !receipt);
  const completion = Math.round((all.length-first.length) / all.length * 100);
  const chose = selected ? items[selected] : null;
  const proteinGroups=sharing ? ['Poulet','Veggie'] : ['Bœuf','Poulet','Poisson','Veggie'];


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
  useEffect(()=>{ trayRef.current?.scrollTo(0,0); },[tab]);

  function resetAssembly() {
    setBoard(newBoard()); setUndo([]); setTab('Pain'); setSelected(null); setDetail(null);
    setPractice(null); setReceipt(null); setHint(false); setStarted(null); setSeconds(90); setNotice('');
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
      if (sharing || board.closed) return;
      if (board.bread===id) {setTab('Sauces'); return;}
      if (board.placed.length) {
        setNotice('Annule ou retire les couches avant de changer de pain.');
        return;
      }
      updateBoard({...board,bread:id}); setSelected(null); setTab('Sauces');
    } else if (item.tab==='Emballage') {
      updateBoard({...board,packaging:id,closed:false}); setSelected(null);
    } else {
      if (board.closed) {setNotice('Rouvre l’emballage pour continuer.'); return;}
      setSelected(id); setQuantity(1);
      const knownMeasure = recipe?.steps.find(s=>s.ingredientId===id)?.measurement;
      setMeasure(knownMeasure ?? (item.tab==='Sauces' ? 'application' : 'piece'));
    }
  }
  function canPlace(id:string, target:Target) {
    const item = items[id];
    return inFlight && !board.closed && (sharing ? target==='tray' : target!=='tray') &&
      (item.tab==='Pain' ? !sharing : target==='tray' || Boolean(board.bread));
  }
  function place(id:string,target:Target,at?:{x:number;y:number}) {
    if (!canPlace(id,target)) {
      if (!board.bread && !sharing) setNotice('Choisis d’abord un pain.');
      return;
    }
    const item = items[id];
    if (item.tab==='Pain') {select(id); return;}
    if (item.tab==='Emballage') return;
    if (board.placed.length >= 100) {setNotice('Retire quelques couches avant d’en ajouter.'); return;}
    const configured = recipe?.steps.find(s=>s.ingredientId===id)?.measurement;
    const defaultMeasure = configured ?? (item.tab==='Sauces' ? 'application' : 'piece');
    const value: Placement = {id,target,quantity:selected===id ? quantity : 1,
      measure:selected===id ? measure : defaultMeasure,...at};
    updateBoard({...board,placed:[...board.placed,value]});
    setNotice(`${item.name} · ${targetNames[target]}`);
  }
  function dropAt(x:number,y:number) {
    return document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-drop]') ?? null;
  }
  function pointerDown(event:ReactPointerEvent,id:string) {
    if (!inFlight || !event.isPrimary || event.button!==0 || items[id].tab==='Emballage') return;
    drag.current = emptyDrag(id,event);
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event:ReactPointerEvent) {
    const start = drag.current;
    if (!start || start.pointer!==event.pointerId) return;
    if (!start.active && Math.hypot(event.clientX-start.startedX,event.clientY-start.startedY)<7) return;
    const zone = dropAt(event.clientX,event.clientY)?.dataset.drop as Target|undefined;
    const next = {...start,active:true,x:event.clientX,y:event.clientY,over:zone && canPlace(start.id,zone) ? zone : null};
    drag.current=next;
    setGhost(next);
  }
  function endDrag(event:ReactPointerEvent,cancelled=false) {
    const start=drag.current;
    if (!start || start.pointer!==event.pointerId) return;
    drag.current=null;
    setGhost(null);
    if (start.active) {
      suppressClick.current=Date.now()+350;
      const zone=dropAt(event.clientX,event.clientY);
      const target=zone?.dataset.drop as Target|undefined;
      if (!cancelled && zone && target && validTargets.includes(target)) {
        const rect=zone.getBoundingClientRect();
        const limit=(v:number)=>Math.max(-15,Math.min(15,Math.round(v)));
        place(start.id,target,{x:limit((event.clientX-rect.x)/rect.width*100-50),y:limit((event.clientY-rect.y)/rect.height*100-50)});
      }
    }
  }
  function selectFromClick(id:string) {
    if (Date.now()>=suppressClick.current) select(id);
  }
  function submit() {
    if (!recipe || !inFlight || !board.closed) return;
    const issues=grade(recipe,board,service);
    setReceipt({recipe,issues,number:orderNumber});
    setStation(s=>({...s,history:record(s.history,recipe,issues,mode)}));
  }
  function tile(item:Ingredient,quick=false) {
    const canDrag = item.tab!=='Emballage';
    const count = board.placed.filter(p=>p.id===item.id).reduce((n,p)=>n+p.quantity,0);
    return <button key={item.id} type="button" className={`tile${quick?' quick-tile':''}`} aria-pressed={selected===item.id || board.bread===item.id || board.packaging===item.id}
      onClick={()=>selectFromClick(item.id)} disabled={!inFlight || (board.closed && canDrag)} data-item={item.id}>
      <span className={`food-thumb ${canDrag?'grip':''}`} onPointerDown={e=>pointerDown(e,item.id)} onPointerMove={pointerMove}
        onPointerUp={end=>endDrag(end)} onPointerCancel={end=>endDrag(end,true)} onLostPointerCapture={end=>endDrag(end,true)}>
        <Food id={item.id}/>
      </span>
      <span>{item.name}</span>
      {item.group?.startsWith('Bœuf') && <small>{item.group.split(' · ')[1]}</small>}
      {station.arabic && item.ar && <small lang="ar" dir="rtl">{item.ar}</small>}
      {count>0 && <span className="badge" aria-label={`Quantité posée ${count}`}>{count}</span>}
    </button>;
  }
  function zone(target:Target) {
    const parts=board.placed.filter(p=>p.target===target);
    const count=parts.reduce((n,p)=>n+(p.measure==='grams' ? 1 : p.quantity),0);
    return <div key={target} className={`drop ${target} ${ghost?.over===target?'over':''}`}>
      <button type="button" className={`surface ${board.bread || sharing ? 'has-base' : ''}`} data-drop={target} aria-label={targetNames[target]}
        disabled={!inFlight || board.closed} onClick={()=>{if(Date.now()>=suppressClick.current) selected ? place(selected,target) : setDetail(detail===target ? null : target);}}>
        {!board.bread && !sharing && <span className="empty-ring"><Icon name="plus"/></span>}
        {board.bread && <span className="food-layer bun"><Food id={board.bread} half={target} expanded/></span>}
        {sharing && <span className="food-layer tray-base"><Food id={board.packaging==='trayShare'?'trayShare':'boxShare'}/></span>}
        {parts.flatMap((part,index)=>{
          const copies=part.measure==='grams' ? 1 : Math.min(part.quantity,sharing ? 20 : 6);
          return Array.from({length:copies},(_,copy)=>{
            const before=parts.slice(0,index).reduce((n,p)=>n+(p.measure==='grams'?1:Math.min(p.quantity,20)),0);
            const position=before+copy;
            const size=sharing?24:part.id==='pickles'?36:part.id==='tomato'?69:part.measure==='application'?69:85;
            const x=sharing ? (position%4-1.5)*20 : (part.x ?? 0)*.62+(copy%2?7:-4)+(index%3-1)*3;
            const y=sharing ? (Math.floor(position/4)%4-1.5)*16 : (part.y ?? 0)*.62+(copy%2?-4:3)+(index%3-1)*4;
            return <span key={`${index}-${copy}`} className="food-layer placed" style={{width:`${size}%`,transform:`translate(calc(-50% + ${x*100/size}%),calc(-50% + ${y*100/size}%)) rotate(${(position%7-3)*6}deg)`}}>
              <Food id={part.id}/>
            </span>;
          });
        })}
      </button>
      <button type="button" className="zone-label" disabled={!parts.length || board.closed || !inFlight} onClick={()=>setDetail(detail===target?null:target)}
        aria-expanded={detail===target}>{targetNames[target]}{count>0 && ` · ${count}`}</button>
    </div>;
  }
  return <div className="app" onPointerDownCapture={()=>{suppressClick.current=0;}}>
    <header className="masthead">
      <a className="brand" href="./" aria-label="SHIFT Atelier assemblage"><span>SHIFT<span>!</span></span><small>ATELIER ASSEMBLAGE</small></a>
      <div className="header-actions">
        <button className="icon-btn" onClick={()=>setPanel('library')} aria-label="Recettes et réglages"><Icon name="book"/></button>
        <button className="icon-btn" onClick={()=>setPanel('stats')} aria-label="Progression"><Icon name="stats"/></button>
      </div>
    </header>
    <nav className="modes" aria-label="Mode d’entraînement">
      {(Object.keys(modes) as Mode[]).map(value=><button key={value} className={value===mode?'active':''} aria-pressed={mode===value}
        onClick={()=>changeMode(value)} disabled={value==='review' && !problems.length && value!==mode}>{modes[value]}{value==='review' && problems.length>0 ? ` · ${problems.length}` : ''}</button>)}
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
              <div className={`board ${board.closed?'folded':''} ${sharing?'sharing':''}`}>
                <div className={`zones zones-${targets.length}`}>{targets.map(zone)}</div>
                {board.closed && board.packaging && <div className="wrapped"><Food id={board.packaging}/><strong>{items[board.packaging].name}</strong></div>}
              </div>
              <div className="station-note" role="status">{notice || (board.closed ? 'Emballage fermé' : sharing ? 'Dépose les pièces dans la barquette' : board.bread ? 'Dépose sur la section de ton choix' : 'Choisis un pain pour commencer')}</div>
            </div>
            <aside className="quick" aria-label="Sauces à portée de main">{sauceIds.map(id=>tile(items[id],true))}</aside>
          </div>
          {sharing && <div className="service"><button type="button" aria-pressed={service==='takeout'} disabled={!inFlight || board.closed} onClick={()=>setService('takeout')}>À emporter</button><button type="button" aria-pressed={service==='here'} disabled={!inFlight || board.closed} onClick={()=>setService('here')}>Sur place</button></div>}
          {mode==='rush' && <div className="rush"><span>File · {queue.length}</span><span>{queue.slice(1,3).map(r=>r.name).join(' · ')}</span><label><input type="checkbox" checked={timed} onChange={e=>{setTimed(e.target.checked);setStarted(e.target.checked?Date.now():null);setSeconds(90);}}/> {timed ? `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}` : 'Chrono'}</label></div>}
        </section>

        {receipt ? <section className="receipt" aria-live="polite">
          <h2>{receipt.issues.length ? 'À retravailler' : recipe.needsVerification ? 'Montage réussi sur les points vérifiés' : 'Commande réussie'}</h2>
          {([1,2] as const).map(level=>receipt.issues.some(i=>i.level===level) && <div className="error-group" key={level}><h3>Niveau {level} · {level===1?'Composants et placement':'Quantités'}</h3>
            <ul>{receipt.issues.filter(i=>i.level===level).map((issue,i)=><li key={i}>{issue.text}</li>)}</ul></div>)}
          {recipe.needsVerification && <p>{recipe.notes || 'Certaines valeurs restent à vérifier.'}</p>}
          <button className="primary" onClick={advance}>{mode==='review'?'Continuer la révision':first.length?'Commande suivante':'Passer aux révisions'}</button>
        </section> : <>
          {detail && <section className="layers"><div><h2>{targetNames[detail]}</h2><button className="link" onClick={()=>setDetail(null)}>Fermer</button></div>
            <ul>{board.placed.map((part,index)=>part.target===detail && <li key={index}><span>{items[part.id].name} · {part.quantity} {units[part.measure]}</span>
              <button onClick={()=>{updateBoard({...board,placed:board.placed.filter((_,i)=>i!==index)});setDetail(detail);}} aria-label={`Retirer ${items[part.id].name}`}>Retirer</button></li>)}</ul></section>}
          <section className="ingredients" aria-label="Ingrédients">
            <div className="ingredient-head"><h2>{sharing?'Comptage':'Ingrédients'}</h2>{mode==='guided' && <button className="link" aria-expanded={hint} onClick={()=>setHint(!hint)}>{hint?'Fermer l’aide':'Voir l’aide'}</button>}</div>
            {hint && mode==='guided' && <div className="hints"><label><input type="checkbox" checked={showQuantities} onChange={e=>setShowQuantities(e.target.checked)}/> Afficher les quantités</label>
              <p>{[recipe.breadType && items[recipe.breadType].name,expectedPack(recipe,service) && items[expectedPack(recipe,service)!].name].filter(Boolean).join(' · ')}</p>
              <ol>{recipe.steps.map((s,i)=><li key={i}>{items[s.ingredientId].name} · {s.target ? targetNames[s.target] : 'Section à confirmer'}{showQuantities ? (s.quantity!==null && s.verificationStatus==='verified' ? ` · ${s.quantity} ${units[s.measurement]}`:' · Quantité à confirmer') : ''}</li>)}</ol>
            </div>}
            <nav className="ingredient-tabs" aria-label="Familles d’ingrédients">
              {(sharing ? tabs.filter(x=>x==='Protéines'||x==='Emballage') : tabs).map(value=><button key={value} aria-pressed={value===(sharing&&tab==='Pain'?'Protéines':tab)} onClick={()=>setTab(value)}>{value}</button>)}
            </nav>
            {chose && <div className="quantity"><span>{chose.name}</span><button aria-label="Réduire la quantité" onClick={()=>setQuantity(Math.max(measure==='grams'?.01:1,Math.round((quantity-1)*100)/100))} disabled={quantity<=(measure==='grams'?.01:1)}>−</button>
              {measure==='grams' ? <label className="gram-input"><input aria-label="Grammes par dépôt" type="number" step=".01" min=".01" max="100" value={quantity}
                onChange={e=>{const value=e.target.valueAsNumber;if(value>0&&value<=100)setQuantity(value);}}/> g</label> : <output>{quantity} {units[measure]}</output>}<button aria-label="Augmenter la quantité" onClick={()=>setQuantity(Math.min(measure==='grams'?100:30,Math.round((quantity+1)*100)/100))}>+</button>
              <button className="qty-clear" aria-label="Désélectionner" onClick={()=>setSelected(null)}>×</button></div>}
            <div className="stock" ref={trayRef}>
              {(sharing && tab==='Pain' ? 'Protéines' : tab)==='Protéines' ? proteinGroups.map(group=><div key={group} className="ingredient-group"><h3>{group}</h3><div className="tiles">{ingredients.filter(i=>i.group===group || (group==='Bœuf' && i.group?.startsWith('Bœuf'))).map(i=>tile(i))}</div></div>)
                : <div className="tiles">{ingredients.filter(i=>i.tab===tab && !sauceIds.includes(i.id)).map(i=>tile(i))}</div>}
            </div>
          </section>
          <footer className="controls">
            {board.closed ? <><button className="secondary" onClick={()=>updateBoard({...board,closed:false})}>Rouvrir</button><button className="primary" onClick={submit}>Envoyer la commande</button></>
              : board.packaging ? <button className="primary" disabled={!board.bread && !sharing} onClick={()=>{updateBoard({...board,closed:true});setSelected(null);}}>Fermer l’emballage</button>
              : <button className="secondary full" onClick={()=>{setTab('Emballage');setSelected(null);}}>Choisir l’emballage <Icon name="arrow"/></button>}
          </footer>
        </>}
      </> : <section className="complete"><h1>{problems.length?'Passe aux révisions':'Tour terminé'}</h1><p>{problems.length?`${problems.length} commande(s) à refaire.`:'Tous les montages évalués sont réussis. Consulte les recettes pour confirmer les valeurs restantes.'}</p>
        <button className="primary" onClick={()=>problems.length?changeMode('review'):setPanel('stats')}>{problems.length?'Réviser les erreurs':'Voir ma progression'}</button>
        {mode==='review' && first.length>0 && <button className="secondary" onClick={()=>changeMode('guided')}>Reprendre le premier tour</button>}</section>}
      {storageFailed && <p className="storage" role="alert">Stockage indisponible. La progression restera dans cet onglet.</p>}
    </main>
    {ghost && <div className="ghost" style={{left:ghost.x,top:ghost.y}}><Food id={ghost.id}/></div>}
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
