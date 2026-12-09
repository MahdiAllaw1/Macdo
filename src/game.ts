import { items } from './catalogue.ts';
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
/**
 * Évaluation volontairement simple : quels ingrédients et quelles quantités ?
 * La face choisie (haut, bas, intermédiaire), la position et l'ordre des couches
 * servent uniquement au dessin. Ils ne sont JAMAIS des critères de correction.
 * Les doses non confirmées sont vérifiées pour leur présence, pas leur quantité.
 */
export function grade(recipe: Recipe, board: Board): Issue[] {
  const errors: Issue[] = [];
  const issue = (level: Issue['level'], code: string, id: string, text: string) =>
    errors.push({level, code, id, text});

  if (recipe.breadType !== board.bread) {
    issue(1, 'bread', recipe.breadType ?? 'bread',
      `Pain choisi : ${name(board.bread)}. Attendu : ${name(recipe.breadType)}.`);
  }

  const ids = new Set([
    ...recipe.steps.map(step => step.ingredientId),
    ...board.placed.map(part => part.id),
  ]);
  for (const id of ids) {
    const expected = recipe.steps.filter(step => step.ingredientId === id);
    const actual = board.placed.filter(part => part.id === id);
    if (!expected.length) {
      issue(1, 'extra', id, `${name(id)} en trop.`);
      continue;
    }
    if (!actual.length) {
      issue(1, 'missing', id, `${name(id)} manquant.`);
      continue;
    }

    // Les quantités sont cumulées sur TOUT le sandwich, face et ordre ignorés.
    // Une quantité non confirmée n'est jamais utilisée pour pénaliser le joueur.
    if (expected.some(step => step.quantity === null || step.verificationStatus !== 'verified')) {
      continue;
    }
    for (const unit of new Set(expected.map(step => step.measurement))) {
      const wanted = expected
        .filter(step => step.measurement === unit)
        .reduce((sum, step) => sum + (step.quantity ?? 0), 0);
      const got = actual
        .filter(part => part.measure === unit)
        .reduce((sum, part) => sum + part.quantity, 0);
      if (Math.abs(got - wanted) > 1e-8) {
        issue(2, 'quantity', id,
          `${name(id)} : ${got} ${units[unit]}, attendu ${wanted}.`);
      }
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
