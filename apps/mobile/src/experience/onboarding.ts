import type { OnboardingConfig, Question } from '@/config/schema';

/**
 * Fit-check decision tree. Pure functions over remote config, so question
 * wording, order, branching and length change without a rebuild.
 *
 * Branching: an answered option's `next` wins (first selected option that has
 * one), then the question's `next`, then the following id in `questionOrder`.
 * Jumps only go forward in `questionOrder`, so a bad config can't loop.
 */
export type Answer = { kind: 'options'; ids: string[] } | { kind: 'text'; text: string };
export type Answers = Record<string, Answer>;

export function orderedQuestions(cfg: OnboardingConfig): Question[] {
  const byId = new Map(cfg.questions.map((q) => [q.id, q]));
  return cfg.questionOrder.map((id) => byId.get(id)).filter((q): q is Question => !!q);
}

export function nextQuestionId(cfg: OnboardingConfig, currentId: string, answer: Answer | undefined): string | null {
  const order = orderedQuestions(cfg).map((q) => q.id);
  const index = order.indexOf(currentId);
  if (index === -1) return order[0] ?? null;
  const question = orderedQuestions(cfg)[index]!;
  const isForward = (id: string | undefined): id is string => !!id && order.indexOf(id) > index;

  if (answer?.kind === 'options') {
    const jump = question.options.find((o) => answer.ids.includes(o.id) && isForward(o.next));
    if (jump?.next) return jump.next;
  }
  if (isForward(question.next)) return question.next;
  return order[index + 1] ?? null;
}

/** Ids of the questions on the path the answers take, from the first question. */
export function answeredPath(cfg: OnboardingConfig, answers: Answers): string[] {
  const path: string[] = [];
  let id = orderedQuestions(cfg)[0]?.id ?? null;
  while (id && answers[id]) {
    path.push(id);
    id = nextQuestionId(cfg, id, answers[id]);
  }
  return path;
}

/** Steps left if the user takes default answers from `fromId` on (for the progress bar). */
export function remainingSteps(cfg: OnboardingConfig, fromId: string | null): number {
  let count = 0;
  for (let id = fromId; id; id = nextQuestionId(cfg, id, undefined)) count += 1;
  return count;
}

export function isAnswerValid(question: Question, answer: Answer | undefined): boolean {
  if (!answer) return question.optional;
  if (answer.kind === 'text') return question.optional || answer.text.trim().length > 0;
  if (answer.ids.length === 0) return question.optional;
  const max = question.kind === 'multi' ? (question.maxSelections ?? question.options.length) : 1;
  return answer.ids.length <= max;
}

export function score(cfg: OnboardingConfig, answers: Answers): number {
  const byId = new Map(cfg.questions.map((q) => [q.id, q]));
  let total = 0;
  for (const id of answeredPath(cfg, answers)) {
    const a = answers[id];
    if (a?.kind !== 'options') continue;
    for (const o of byId.get(id)?.options ?? []) if (a.ids.includes(o.id)) total += o.score;
  }
  return total;
}

export function outcome(cfg: OnboardingConfig, answers: Answers): { result: 'ready' | 'not_ready'; score: number } {
  const s = score(cfg, answers);
  const chosen = answeredPath(cfg, answers).flatMap((id) => {
    const a = answers[id];
    return a?.kind === 'options' ? a.ids : [];
  });
  const hard = chosen.some((id) => cfg.hardNotReadyOptionIds.includes(id));
  return { result: hard || s < cfg.notReadyBelowScore ? 'not_ready' : 'ready', score: s };
}

/** Toggling an option respects single/multi rules and `exclusive` options (e.g. "Nothing yet"). */
export function toggleOption(question: Question, current: string[], optionId: string): string[] {
  if (question.kind !== 'multi') return [optionId];
  if (current.includes(optionId)) return current.filter((id) => id !== optionId);
  const option = question.options.find((o) => o.id === optionId);
  if (option?.exclusive) return [optionId];
  const withoutExclusive = current.filter((id) => !question.options.find((o) => o.id === id)?.exclusive);
  const max = question.maxSelections ?? question.options.length;
  return withoutExclusive.length >= max ? withoutExclusive : [...withoutExclusive, optionId];
}
