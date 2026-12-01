import { items, targetNames } from './catalogue.ts';
import type { Recipe, Target, Measure } from './catalogue.ts';

export type Placement = {id: string; target: Target; quantity: number; measure: Measure; x?: number; y?: number};
export type Board = {bread: string | null; placed: Placement[]; packaging: string | null; closed: boolean};
export type Issue = {level: 1 | 2; code: string; id: string; text: string};
export type Attempt = {recipe: string; issues: Issue[]; practice: boolean; at: number};
export type Mode = 'guided' | 'memory' | 'rush' | 'review';
export type History = {attempts: Attempt[]; reviewCycles: number; reviewQueue: string[]};
export const newBoard = (): Board => ({bread:null, placed:[], packaging:null, closed:false});
export const newHistory = (): History => ({attempts:[], reviewCycles:0, reviewQueue:[]});
export const expectedPack = (recipe: Recipe, service: 'takeout' | 'here') =>
  recipe.packaging === 'service' ? (service === 'here' ? 'trayShare' : 'boxShare') : recipe.packaging;
const name = (id: string | null) => id ? (items[id]?.name ?? id) : 'aucun';
export const units: Record<Measure, string> = {piece:'pièce(s)', application:'dose(s)', grams:'g'};
export function grade(recipe: Recipe, board: Board, service: 'takeout' | 'here' = 'takeout'): Issue[] {
  const errors: Issue[] = [];
  const issue = (level: Issue['level'], code: string, id: string, text: string) => errors.push({level, code, id, text});
  if (recipe.breadType !== board.bread) issue(1,'bread',recipe.breadType ?? 'bread',`Pain choisi : ${name(board.bread)}. Attendu : ${name(recipe.breadType)}.`);
  const packaging = expectedPack(recipe, service);
  if (!board.closed || (packaging && board.packaging !== packaging)) {
    issue(1,'packaging',packaging ?? 'packaging',`Emballage : ${name(board.packaging)}${board.closed ? '' : ' (ouvert)'}. Attendu : ${packaging ? name(packaging) : 'emballage fermé, référence à confirmer'}.`);
  }
  for (const id of new Set([...recipe.steps.map(s => s.ingredientId), ...board.placed.map(p => p.id)])) {
    const expected = recipe.steps.filter(s => s.ingredientId === id);
    const actual = board.placed.filter(p => p.id === id);
    if (!expected.length) { issue(1,'extra',id,`${name(id)} en trop.`); continue; }
    if (!actual.length) { issue(1,'missing',id,`${name(id)} manquant.`); continue; }
    const dynamicTarget = expected.some(s => s.target === null);
    const targets = new Set(dynamicTarget ? [null] : expected.map(s => s.target));
    const wrongTargets = dynamicTarget ? [] : actual.filter(p => !targets.has(p.target));
    if (wrongTargets.length) issue(1,'placement',id,`${name(id)} sur ${[...new Set(wrongTargets.map(p => targetNames[p.target]))].join(', ')}. Attendu : ${[...targets].map(t => t && targetNames[t]).join(', ')}.`);
    for (const target of targets) {
      const steps = expected.filter(s => dynamicTarget || s.target === target);
      const placements = actual.filter(p => dynamicTarget || p.target === target);
      if (!placements.length) {
        if (!wrongTargets.length || targets.size > 1) issue(1,'missing',id,`${name(id)} manquant sur ${target && targetNames[target]}.`);
        continue;
      }
      if (steps.some(s => s.quantity === null || s.verificationStatus !== 'verified')) continue;
      for (const measure of new Set(steps.map(s => s.measurement))) {
        const wanted = steps.filter(s => s.measurement === measure).reduce((n,s) => n + (s.quantity ?? 0),0);
        const got = placements.filter(p => p.measure === measure).reduce((n,p) => n + p.quantity,0);
        if (Math.abs(got - wanted) > 1e-8) issue(2,'quantity',id,`${name(id)}${target ? ' · ' + targetNames[target] : ''} : ${got} ${units[measure]}, attendu ${wanted}.`);
      }
    }
  }
  if (!errors.length) {
    for (const target of ['bottom','middle','top'] as const) {
      const steps = recipe.steps.filter(s => s.target === target).sort((a,b) => a.sequence - b.sequence);
      // Compare only confidently identified layers, in groups so one two-dose action
      // is equivalent to two successive one-dose actions.
      const certain = new Set(steps.filter(s => s.verificationStatus === 'verified').map(s => s.ingredientId));
      if (steps.some(s => s.target === target && s.verificationStatus !== 'verified')) {
        for (const s of steps.filter(s => s.verificationStatus !== 'verified')) certain.delete(s.ingredientId);
      }
      const compact = (ids: string[]) => ids.filter(id => certain.has(id)).filter((id,i,all) => i === 0 || all[i-1] !== id);
      const expected = compact(steps.map(s => s.ingredientId));
      const actual = compact(board.placed.filter(p => p.target === target).map(p => p.id));
      if (expected.join('|') !== actual.join('|')) issue(1,'sequence','sequence',`Ordre sur ${targetNames[target]} : ${expected.map(name).join(' → ')}.`);
    }
  }
  return errors;
}
export function latest(history: History) {
  return new Map(history.attempts.map(attempt => [attempt.recipe, attempt]));
}
export function pending(history: History) {
  return [...latest(history)].filter(([,attempt]) => attempt.issues.length).map(([id]) => id);
}
export function shuffled(ids: string[]) {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
export function nextReview(history: History, valid: string[]): History {
  const remaining = pending(history).filter(id => valid.includes(id));
  const queue = history.reviewQueue.filter(id => remaining.includes(id));
  return {...history, reviewQueue: queue.length ? queue : shuffled(remaining)};
}
export function record(history: History, recipe: Recipe, issues: Issue[], mode: Mode): History {
  const reviewQueue = mode === 'review' ? history.reviewQueue.filter(id => id !== recipe.id) : history.reviewQueue;
  return {attempts: [...history.attempts, {recipe:recipe.id,issues,practice:recipe.needsVerification,at:Date.now()}],
    reviewQueue, reviewCycles: history.reviewCycles + Number(mode === 'review' && history.reviewQueue.length > 0 && !reviewQueue.length)};
}
