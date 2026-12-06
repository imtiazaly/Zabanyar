export interface Vocabulary {
  id?: number;
  word: string;
  partOfSpeech: string;
  urduMeaning: string;
  simpleEnglishMeaning: string;
  contextualMeaning: string;
  exampleSentence: string;
  savedAt: Date;
}
