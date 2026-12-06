import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Card from "../../../components/ui/Card";
import { getWordPronunciation } from "../../../lib/audio/dictionary-api";
import {
  isVocabularySaved,
  saveVocabulary,
} from "../../vocabulary/services/vocabulary-service";
import type { WordCard } from "../types/word-card";

interface WordCardPanelProps {
  data: WordCard;
}

function WordCardPanel({ data }: WordCardPanelProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [audioFailed, setAudioFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const {
    data: pronunciation,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["pronunciation", data.word.toLowerCase()],
    queryFn: () => getWordPronunciation(data.word),
    staleTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });

  useEffect(() => {
    setAudioFailed(false);
    setIsSpeaking(false);

    audioRef.current?.pause();
    window.speechSynthesis?.cancel();

    return () => {
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
    };
  }, [data.word]);

  useEffect(() => {
    let isActive = true;

    setIsSaved(false);
    setSaveError("");

    async function checkSavedStatus() {
      try {
        const saved = await isVocabularySaved(data.word);

        if (isActive) {
          setIsSaved(saved);
        }
      } catch {
        if (isActive) {
          setSaveError("Could not check saved status.");
        }
      }
    }

    void checkSavedStatus();

    return () => {
      isActive = false;
    };
  }, [data.word]);

  async function handleSaveWord() {
    if (isSaved || isSaving) {
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      await saveVocabulary(data);
      setIsSaved(true);
    } catch {
      setSaveError("Could not save this word. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handlePlayFallback() {
    if (!("speechSynthesis" in window)) {
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(data.word);
    utterance.lang = "en-US";
    utterance.rate = 0.85;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function handleAudioError() {
    setAudioFailed(true);
  }

  return (
    <Card>
      <div className="mb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">{data.word}</h2>
            <span className="text-sm text-muted">{data.partOfSpeech}</span>
          </div>

          <button
            type="button"
            onClick={handleSaveWord}
            disabled={isSaved || isSaving}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaved ? "✓ Saved" : isSaving ? "Saving..." : "Save Word"}
          </button>
        </div>

        {saveError && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {saveError}
          </p>
        )}

        <div className="mt-3 space-y-3">
          <h3 className="text-sm font-semibold">Pronunciation</h3>

          {isLoading && (
            <p className="text-sm text-muted">Loading pronunciation...</p>
          )}

          {isError && (
            <p className="text-sm text-muted">
              Dictionary pronunciation is unavailable.
            </p>
          )}

          {pronunciation && (
            <p className="text-sm">
              IPA: {pronunciation.ipa ?? "Not available"}
            </p>
          )}

          {pronunciation?.audioUrl && (
            <div className="space-y-2">
              <audio
                ref={audioRef}
                controls
                preload="none"
                src={pronunciation.audioUrl}
                onError={handleAudioError}
                onPlay={() => setAudioFailed(false)}
                className="w-full"
              >
                Your browser does not support audio playback.
              </audio>

              {audioFailed && (
                <p className="text-sm text-muted">
                  Dictionary audio could not be loaded. Try browser
                  pronunciation.
                </p>
              )}
            </div>
          )}

          {(!pronunciation?.audioUrl || audioFailed || isError) && (
            <button
              type="button"
              onClick={handlePlayFallback}
              disabled={isSpeaking}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSpeaking ? "Playing..." : "▶ Play Pronunciation"}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <section>
          <h3 className="mb-1 text-sm font-semibold">Urdu Meaning</h3>
          <p dir="rtl" className="text-lg">
            {data.urduMeaning}
          </p>
        </section>

        <section>
          <h3 className="mb-1 text-sm font-semibold">Simple English Meaning</h3>
          <p className="text-sm leading-7">{data.simpleEnglishMeaning}</p>
        </section>

        <section>
          <h3 className="mb-1 text-sm font-semibold">
            Meaning in This Sentence
          </h3>
          <p className="text-sm leading-7">{data.contextualMeaning}</p>
        </section>

        <section>
          <h3 className="mb-1 text-sm font-semibold">Example Sentence</h3>
          <p className="text-sm leading-7">{data.exampleSentence}</p>
        </section>
      </div>
    </Card>
  );
}

export default WordCardPanel;
