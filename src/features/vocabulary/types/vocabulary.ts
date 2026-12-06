export interface Vocabulary {
  id?: number;
  word: string;
  wordKey: string;
  partOfSpeech: string;
  urduMeaning: string;
  simpleEnglishMeaning: string;
  contextualMeaning: string;
  exampleSentence: string;
  savedAt: Date;
}