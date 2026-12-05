import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Card from "../../../components/ui/Card";
import { getWordPronunciation } from "../../../lib/audio/dictionary-api";
import type { WordCard } from "../types/word-card";

interface WordCardPanelProps {
  data: WordCard;
}

type PlaybackState = "idle" | "loading" | "playing" | "speaking";

function WordCardPanel({ data }: WordCardPanelProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fallbackStartedRef = useRef(false);

  const [audioFailed, setAudioFailed] = useState(false);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");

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
    const audio = audioRef.current;

    audio?.pause();

    if (audio) {
      audio.currentTime = 0;
    }

    window.speechSynthesis?.cancel();

    setAudioFailed(false);
    setPlaybackState("idle");
    fallbackStartedRef.current = false;

    return () => {
      audio?.pause();
      window.speechSynthesis?.cancel();
    };
  }, [data.word]);

  function playFallback() {
    if (fallbackStartedRef.current) {
      return;
    }

    fallbackStartedRef.current = true;

    if (!("speechSynthesis" in window)) {
      setPlaybackState("idle");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(data.word);
    utterance.lang = "en-US";
    utterance.rate = 0.85;

    utterance.onstart = () => {
      setPlaybackState("speaking");
    };

    utterance.onend = () => {
      setPlaybackState("idle");
      fallbackStartedRef.current = false;
    };

    utterance.onerror = () => {
      setPlaybackState("idle");
      fallbackStartedRef.current = false;
    };

    window.speechSynthesis.speak(utterance);
  }

  async function handlePlay() {
    if (playbackState !== "idle") {
      return;
    }

    fallbackStartedRef.current = false;

    const audio = audioRef.current;

    if (!pronunciation?.audioUrl || audioFailed || !audio) {
      playFallback();
      return;
    }

    setPlaybackState("loading");

    try {
      audio.currentTime = 0;
      await audio.play();
      setPlaybackState("playing");
    } catch {
      setAudioFailed(true);
      setPlaybackState("idle");
      playFallback();
    }
  }

  function handleAudioError() {
    setAudioFailed(true);

    if (playbackState === "loading" || playbackState === "playing") {
      setPlaybackState("idle");
      playFallback();
    }
  }

  function handleAudioEnded() {
    setPlaybackState("idle");
  }

  const isBusy =
    playbackState === "loading" ||
    playbackState === "playing" ||
    playbackState === "speaking";

  return (
    <Card>
      <div className="mb-5">
        <h2 className="text-2xl font-bold">{data.word}</h2>
        <span className="text-sm text-muted">{data.partOfSpeech}</span>

        <div className="mt-3 space-y-2">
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
            <audio
              ref={audioRef}
              src={pronunciation.audioUrl}
              preload="none"
              onError={handleAudioError}
              onEnded={handleAudioEnded}
              className="hidden"
            />
          )}

          <button
            type="button"
            onClick={handlePlay}
            disabled={isBusy}
            aria-label={`Play pronunciation of ${data.word}`}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {playbackState === "loading" && "Loading audio..."}
            {playbackState === "playing" && "Playing audio..."}
            {playbackState === "speaking" && "Speaking..."}
            {playbackState === "idle" && "▶ Play Pronunciation"}
          </button>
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
