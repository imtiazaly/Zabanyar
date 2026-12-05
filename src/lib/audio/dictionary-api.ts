const DICTIONARY_API_URL = "https://api.dictionaryapi.dev/api/v2/entries/en";

export interface DictionaryPronunciation {
  ipa: string | null;
  audioUrl: string | null;
}

interface DictionaryPhonetic {
  text?: string;
  audio?: string;
}

interface DictionaryEntry {
  phonetics?: DictionaryPhonetic[];
}

export async function getWordPronunciation(
  word: string,
): Promise<DictionaryPronunciation> {
  const normalizedWord = word.trim().toLowerCase();

  if (!normalizedWord) {
    throw new Error("Word is required.");
  }

  const response = await fetch(
    `${DICTIONARY_API_URL}/${encodeURIComponent(normalizedWord)}`,
  );

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Pronunciation not found."
        : "Unable to fetch pronunciation.",
    );
  }

  const entries: DictionaryEntry[] = await response.json();
  const phonetics = entries.flatMap((entry) => entry.phonetics ?? []);

  const ipa = phonetics.find((item) => item.text?.trim())?.text ?? null;

  const audioUrl = phonetics.find((item) => item.audio?.trim())?.audio ?? null;

  console.log("Pronunciation audio URL:", audioUrl);

  return {
    ipa,
    audioUrl: audioUrl
      ? audioUrl.startsWith("//")
        ? `https:${audioUrl}`
        : audioUrl
      : null,
  };
}
