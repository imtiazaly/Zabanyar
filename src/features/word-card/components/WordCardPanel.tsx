import { useQuery } from "@tanstack/react-query";
import Card from "../../../components/ui/Card";
import { getWordPronunciation } from "../../../lib/audio/dictionary-api";
import type { WordCard } from "../types/word-card";

interface WordCardPanelProps {
  data: WordCard;
}

function WordCardPanel({ data }: WordCardPanelProps) {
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
              Pronunciation is currently unavailable.
            </p>
          )}

          {pronunciation && (
            <>
              <p className="text-sm">
                IPA: {pronunciation.ipa ?? "Not available"}
              </p>

              {pronunciation.audioUrl && (
                <audio
                  controls
                  preload="none"
                  src={pronunciation.audioUrl}
                  className="w-full"
                >
                  Your browser does not support audio playback.
                </audio>
              )}
            </>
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
