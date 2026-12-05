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
  phonetic?: string;
  phonetics?: DictionaryPhonetic[];
}

function normalizeAudioUrl(audio?: string): string | null {
  const value = audio?.trim();

  if (!value) {
    return null;
  }

  try {
    const url = new URL(value, "https://api.dictionaryapi.dev");

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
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

  const ipa =
    phonetics.find((item) => item.text?.trim())?.text?.trim() ??
    entries.find((entry) => entry.phonetic?.trim())?.phonetic?.trim() ??
    null;

  const audioUrl =
    phonetics
      .map((item) => normalizeAudioUrl(item.audio))
      .find((url): url is string => url !== null) ?? null;

  return {
    ipa,
    audioUrl,
  };
}
