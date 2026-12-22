import type { Submission } from './submission';

/** O nome de uma escolha do envio; registro apagado depois do envio não tem nome. */
export const choiceName = (choice: Submission['professor'], unknown: string) =>
  choice ? (choice.name ?? 'Apagado depois do envio') : unknown;

export const hasDuplicates = ({ duplicates }: Submission) =>
  duplicates.identicalPending > 0 ||
  duplicates.identicalExamIds.length > 0 ||
  duplicates.sameDescriptionExamIds.length > 0;
