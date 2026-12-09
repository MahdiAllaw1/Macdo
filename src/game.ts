import { items, targetNames } from './catalogue.ts';
import type { Recipe, Target, Measure } from './catalogue.ts';

export type Placement = {id: string; target: Target; quantity: number; measure: Measure; x?: number; y?: number};
export type Board = {bread: string | null; placed: Placement[]; middleStacked: boolean; closed: boolean};
export type Issue = {level: 1 | 2; code: string; id: string; text: string};
export type Attempt = {recipe: string; issues: Issue[]; practice: boolean; at: number};
export type Mode = 'guided' | 'memory' | 'rush' | 'review';
export type History = {attempts: Attempt[]; reviewCycles: number; reviewQueue: string[]};
export const newBoard = (): Board => ({bread:null, placed:[], middleStacked:false, closed:false});
export const newHistory = (): History => ({attempts:[], reviewCycles:0, reviewQueue:[]});
const name = (id: string | null) => id ? (items[id]?.name ?? id) : 'aucun';
export const units: Record<Measure, string> = {piece:'pièce(s)', application:'dose(s)', grams:'g'};
function gradeExact(recipe: Recipe, board: Board): Issue[] {
  const errors: Issue[] = [];
  const issue = (level: Issue['level'], code: string, id: string, text: string) => errors.push({level, code, id, text});
  if (recipe.breadType !== board.bread) issue(1,'bread',recipe.breadType ?? 'bread',`Pain choisi : ${name(board.bread)}. Attendu : ${name(recipe.breadType)}.`);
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
  // The ingredient order is educational guidance, not a scored requirement.
  // In particular, ketchup before moutarde must not be considered an error.
  // We grade identity, count and the specified bread section only.
  return errors;
}
/** Big Mac: haut et bas peuvent être inversés sans erreur, du moment que
 * chaque face est une garniture complète : cornichons sur l'une, cheddar sur l'autre.
 * L'intermédiaire est déjà posé sur le haut dès le choix du pain.
 * Ni empilage ni fermeture supplémentaires ne sont demandés au joueur.
 */
export function grade(recipe: Recipe, board: Board): Issue[] {
  const normal = gradeExact(recipe,board);
  if (recipe.id !== 'bigmac') return normal;
  const reversed: Recipe = {...recipe,steps:recipe.steps.map(step=>({
    ...step,target:step.target==='top'?'bottom':step.target==='bottom'?'top':step.target,
  }))};
  const inverse = gradeExact(reversed,board);
  // More weight for wrong ingredients/placement than quantities.
  const score = (issues:Issue[]) => issues.reduce((acc,i)=>acc+(i.level===1?10:1),0);
  return score(inverse)<score(normal)?inverse:normal;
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
