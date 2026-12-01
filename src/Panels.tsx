import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ingredients, items, nationalOnly, targetNames } from './catalogue';
import type { Measure, Recipe, Step, Target } from './catalogue';
import { latest, pending, units } from './game';
import type { History } from './game';

function Sheet({title,children,close}: {title:string;children:ReactNode;close:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} onCancel={e=>{e.preventDefault();close();}} aria-labelledby="sheet-title">
    <header className="sheet-head"><h2 id="sheet-title">{title}</h2><button className="icon-btn" onClick={close} aria-label="Fermer">×</button></header>
    {children}
  </dialog>;
}
export function StatsPanel({all,history,close}: {all:Recipe[];history:History;close:()=>void}) {
  const results=latest(history);
  const first=new Map(history.attempts.slice().reverse().map(a=>[a.recipe,a]));
  const mistakes=history.attempts.flatMap(a=>a.issues);
  const mastered=all.filter(r=>!results.get(r.id)?.issues.length && results.has(r.id) && !results.get(r.id)?.practice && !r.needsVerification);
  const partial=all.filter(r=>results.has(r.id) && !results.get(r.id)?.issues.length && !mastered.includes(r));
  const pendingIds=pending(history);
  const listTop=(level:1|2)=>{
    const tally:Record<string,number>={};
    for(const i of mistakes.filter(i=>i.level===level&&items[i.id]&&(level===2||['missing','extra','placement'].includes(i.code)))) tally[i.id]=(tally[i.id]??0)+1;
    return Object.entries(tally).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,count])=><li key={id}>{items[id].name} · {count}</li>);
  };
  return <Sheet title="Progression" close={close}><div className="sheet-body">
    <dl className="stat-grid">{Object.entries({
      'Recettes disponibles':all.length,'Recettes tentées':results.size,'Recettes maîtrisées':mastered.length,
      'Réussies sur les points vérifiés':partial.length,
      'Réussite au premier essai':first.size?`${Math.round([...first.values()].filter(a=>!a.issues.length).length/first.size*100)} %`:'—',
      'Erreurs de niveau 1':mistakes.filter(i=>i.level===1).length,'Erreurs de niveau 2':mistakes.filter(i=>i.level===2).length,
      'À retravailler':pendingIds.length,'Tours de révision':history.reviewCycles,
    }).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <h3>Familles</h3><ul>{[...new Set(all.map(r=>r.category))].map(c=><li key={c}>{c} · {mastered.filter(r=>r.category===c).length}/{all.filter(r=>r.category===c).length} maîtrisées</li>)}</ul>
    <h3>Erreurs d’ingrédient ou de placement</h3><ul>{listTop(1).length?listTop(1):<li>Aucune.</li>}</ul>
    <h3>Erreurs de quantité</h3><ul>{listTop(2).length?listTop(2):<li>Aucune.</li>}</ul>
    <h3>À retravailler</h3>{pendingIds.length ? <ul>{pendingIds.map(id=><li key={id}>{all.find(r=>r.id===id)?.name ?? id} · {[...new Set(results.get(id)?.issues.map(i=>i.level))].sort().map(l=>`Niveau ${l}`).join(', ')}</li>)}</ul>:<p>Aucune commande en attente.</p>}
  </div></Sheet>;
}
type LibraryProps = {all:Recipe[];arabic:boolean;close:()=>void;toggleArabic:()=>void;move:(id:string,n:number)=>void;save:(r:Recipe)=>void;play:(id:string)=>void};
export function LibraryPanel({all,arabic,close,toggleArabic,move,save,play}:LibraryProps) {
  const [draft,setDraft]=useState<Recipe|null>(null);
  const [message,setMessage]=useState('');
  function step(index:number,change:Partial<Step>) {
    setDraft(old=>old&&({...old,steps:old.steps.map((s,i)=>i===index?{...s,...change}:s)}));
  }
  function moveStep(index:number,change:number) {
    setDraft(old=>{
      if(!old) return old;
      const steps=[...old.steps],next=index+change;
      [steps[index],steps[next]]=[steps[next],steps[index]];
      return {...old,steps};
    });
  }
  function commit(value:Recipe) {
    const accepted=new Set(value.breadType==='mac'?['bottom','middle','top']:value.breadType?['bottom','top']:['tray']);
    if(value.steps.some(s=>s.target&&!accepted.has(s.target))) {setMessage('Une étape vise une section absente du pain sélectionné.');return;}
    if(value.steps.some(s=>s.quantity!==null&&(!Number.isFinite(s.quantity)||s.quantity<=0||s.quantity>(s.measurement==='grams'?100:30)||(!Number.isInteger(s.quantity)&&s.measurement!=='grams')))) {
      setMessage('Entre une quantité valide par étape (1–30 pièces ou doses, jusqu’à 100 g).');return;
    }
    const steps=value.steps.map((s,i)=>({...s,sequence:i+1,verificationStatus:s.quantity===null||s.target===null?'needs_verification' as const:s.verificationStatus}));
    save({...value,steps,needsVerification:Boolean(value.notes.trim()||!value.packaging||steps.some(s=>s.verificationStatus==='needs_verification'))});
    setDraft(null);setMessage('Recette enregistrée sur cet appareil.');
  }
  return <Sheet title={draft?draft.name:'Recettes et réglages'} close={close}><div className="sheet-body">
    {!draft ? <>
      <label className="setting"><input type="checkbox" checked={arabic} onChange={toggleArabic}/> Afficher le vocabulaire libanais</label>
      <p role="status">{message}</p>
      <h3>Ordre d’entraînement</h3><p>Estimation modifiable. Les commandes déjà tentées restent enregistrées.</p>
      <ol className="recipe-list">{all.map((r,i)=><li key={r.id}><button className="recipe-name" onClick={()=>{setDraft(structuredClone(r));setMessage('');}}>{r.name}{r.needsVerification&&<small>À confirmer</small>}</button>
        <button aria-label={`Remonter ${r.name}`} disabled={i===0} onClick={()=>move(r.id,-1)}>↑</button><button aria-label={`Descendre ${r.name}`} disabled={i===all.length-1} onClick={()=>move(r.id,1)}>↓</button></li>)}</ol>
      <h3>Disponibilité locale à confirmer</h3><p>{nationalOnly.join(' · ')}</p>
    </> : <form onSubmit={e=>{e.preventDefault();commit(draft);}}>
      <button className="link" type="button" onClick={()=>{setDraft(null);setMessage('');}}>← Toutes les recettes</button>
      <p>Source · {draft.source}</p><button className="secondary" type="button" onClick={()=>play(draft.id)}>Assembler cette recette</button>
      <div className="edit-grid">
        <label>Pain<select value={draft.breadType??''} onChange={e=>setDraft({...draft,breadType:e.target.value||null})}>
          <option value="">Aucun</option>{ingredients.filter(i=>i.tab==='Pain').map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
        <label>Emballage<select value={draft.packaging??''} onChange={e=>setDraft({...draft,packaging:e.target.value||null})}>
          <option value="">À confirmer</option><option value="service">Selon le service</option>{ingredients.filter(i=>i.tab==='Emballage').map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
      </div>
      <label>Points à confirmer<textarea value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
      {draft.steps.map((s,i)=><fieldset key={i}><legend>Étape {i+1}</legend>
        <div className="edit-grid">
          <label>Ingrédient<select value={s.ingredientId} onChange={e=>step(i,{ingredientId:e.target.value})}>
            {ingredients.filter(i=>i.tab!=='Pain'&&i.tab!=='Emballage').map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
          <label>Section<select value={s.target??''} onChange={e=>step(i,{target:(e.target.value||null) as Target|null})}>
            <option value="">À confirmer</option>{Object.entries(targetNames).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
          <label>Quantité<input type="number" step={s.measurement==='grams'?'.01':'1'} min={s.measurement==='grams'?'0.01':'1'} value={s.quantity??''} placeholder="À confirmer" onChange={e=>step(i,{quantity:e.target.value===''?null:Number(e.target.value)})}/></label>
          <label>Unité<select value={s.measurement} onChange={e=>step(i,{measurement:e.target.value as Measure})}>
            {Object.entries(units).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
        </div>
        <label className="setting"><input type="checkbox" checked={s.verificationStatus==='verified'&&s.quantity!==null&&s.target!==null}
          disabled={s.quantity===null||s.target===null} onChange={e=>step(i,{verificationStatus:e.target.checked?'verified':'needs_verification'})}/> Valeurs vérifiées</label>
        <div className="mini-actions">
          <button type="button" disabled={i===0} onClick={()=>moveStep(i,-1)}>Remonter</button>
          <button type="button" disabled={i===draft.steps.length-1} onClick={()=>moveStep(i,1)}>Descendre</button>
          <button type="button" onClick={()=>setDraft({...draft,steps:draft.steps.filter((_,index)=>index!==i)})}>Retirer</button>
        </div>
      </fieldset>)}
      <p role="status">{message}</p>
      <div className="mini-actions"><button className="secondary" type="button" onClick={()=>setDraft({...draft,steps:[...draft.steps,{ingredientId:'ketchup',target:draft.breadType?'bottom':'tray',quantity:null,measurement:'application',sequence:draft.steps.length+1,verificationStatus:'needs_verification'}]})}>Ajouter une étape</button>
      <button className="primary" type="submit">Enregistrer</button></div>
    </form>}
  </div></Sheet>;
}
