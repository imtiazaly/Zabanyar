import { useEffect, useMemo, useState } from "react";
import AppLayout from "../../../components/layout/AppLayout";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import {
  getSavedVocabulary,
  removeVocabulary,
} from "../services/vocabulary-service";
import type { Vocabulary } from "../types/vocabulary";

function VocabularyPage() {
  const [words, setWords] = useState<Vocabulary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadVocabulary() {
      try {
        const savedWords = await getSavedVocabulary();

        if (isActive) {
          setWords(savedWords);
        }
      } catch {
        if (isActive) {
          setLoadError("Could not load your saved vocabulary.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadVocabulary();

    return () => {
      isActive = false;
    };
  }, []);

  const filteredWords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return words;
    }

    return words.filter((word) =>
      [
        word.word,
        word.partOfSpeech,
        word.urduMeaning,
        word.simpleEnglishMeaning,
        word.contextualMeaning,
        word.exampleSentence,
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [words, searchQuery]);

  async function handleDelete(id: number) {
    setDeletingId(id);

    try {
      await removeVocabulary(id);
      setWords((currentWords) => currentWords.filter((word) => word.id !== id));
    } catch {
      setLoadError("Could not delete this word. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AppLayout>
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">My Vocabulary</h1>
          <p className="mt-2 text-sm text-muted">
            Words you have saved while reading.
          </p>
        </header>

        <div className="mb-4 text-sm text-muted">
          {words.length} {words.length === 1 ? "word" : "words"} saved
        </div>

        {!isLoading && words.length > 0 && (
          <div className="mb-6">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search words, meanings, or sentences..."
              aria-label="Search saved vocabulary"
              className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-primary"
            />
            {searchQuery.trim() && (
              <p className="mt-2 text-xs text-muted">
                {filteredWords.length}{" "}
                {filteredWords.length === 1 ? "result" : "results"} found
              </p>
            )}
          </div>
        )}

        {isLoading && (
          <Card>
            <p className="text-sm text-muted">Loading vocabulary...</p>
          </Card>
        )}

        {loadError && (
          <p role="alert" className="mb-4 text-sm text-red-600">
            {loadError}
          </p>
        )}

        {!isLoading && !loadError && words.length === 0 && (
          <Card>
            <h2 className="text-lg font-semibold">No saved words yet</h2>
            <p className="mt-2 text-sm text-muted">
              Start reading and save words you want to learn.
            </p>
          </Card>
        )}

        {!isLoading &&
          !loadError &&
          words.length > 0 &&
          filteredWords.length === 0 && (
            <Card>
              <h2 className="text-lg font-semibold">No matching words</h2>
              <p className="mt-2 text-sm text-muted">
                Try searching with another word or meaning.
              </p>
            </Card>
          )}

        <div className="space-y-4">
          {filteredWords.map((word) => (
            <Card key={word.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold">{word.word}</h2>
                  {word.partOfSpeech && (
                    <p className="mt-1 text-xs text-muted">
                      {word.partOfSpeech}
                    </p>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={deletingId === word.id}
                  onClick={() => {
                    if (word.id !== undefined) {
                      void handleDelete(word.id);
                    }
                  }}
                >
                  {deletingId === word.id ? "Deleting..." : "Delete"}
                </Button>
              </div>

              <div className="mt-4 space-y-3">
                <section>
                  <h3 className="text-sm font-semibold">Urdu Meaning</h3>
                  <p dir="rtl" className="mt-1 text-base">
                    {word.urduMeaning}
                  </p>
                </section>

                <section>
                  <h3 className="text-sm font-semibold">
                    Simple English Meaning
                  </h3>
                  <p className="mt-1 text-sm leading-7">
                    {word.simpleEnglishMeaning}
                  </p>
                </section>

                <section>
                  <h3 className="text-sm font-semibold">Meaning in Context</h3>
                  <p className="mt-1 text-sm leading-7">
                    {word.contextualMeaning}
                  </p>
                </section>

                <section>
                  <h3 className="text-sm font-semibold">Example Sentence</h3>
                  <p className="mt-1 text-sm leading-7">
                    {word.exampleSentence}
                  </p>
                </section>

                <p className="text-xs text-muted">
                  Saved on{" "}
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                  }).format(new Date(word.savedAt))}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </AppLayout>
  );
}

export default VocabularyPage;
