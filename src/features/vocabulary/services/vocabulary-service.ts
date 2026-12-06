import { db } from "../../../lib/db/database";
import type { Vocabulary } from "../types/vocabulary";

export async function saveVocabulary(
  vocabulary: Omit<Vocabulary, "id" | "wordKey" | "savedAt">,
): Promise<number> {
  const word = vocabulary.word.trim();

  if (!word) {
    throw new Error("Word cannot be empty.");
  }

  const wordKey = word.toLowerCase();

  const existingWord = await db.vocabulary
    .where("wordKey")
    .equals(wordKey)
    .first();

  if (existingWord?.id !== undefined) {
    return existingWord.id;
  }

  return db.vocabulary.add({
    ...vocabulary,
    word,
    wordKey,
    savedAt: new Date(),
  });
}

export async function getSavedVocabulary(): Promise<Vocabulary[]> {
  return db.vocabulary.orderBy("savedAt").reverse().toArray();
}

export async function removeVocabulary(id: number): Promise<void> {
  await db.vocabulary.delete(id);
}

export async function isVocabularySaved(word: string): Promise<boolean> {
  const wordKey = word.trim().toLowerCase();

  if (!wordKey) {
    return false;
  }

  const count = await db.vocabulary.where("wordKey").equals(wordKey).count();

  return count > 0;
}
