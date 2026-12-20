import { useEffect, useRef, useState } from "react";
import AppLayout from "../../../components/layout/AppLayout";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Textarea from "../../../components/ui/Textarea";
import WordCardPanel from "../../word-card/components/WordCardPanel";
import ReaderText from "./ReaderText";

function ReaderPage() {
  const [text, setText] = useState("");
  const [readerText, setReaderText] = useState("");
  const [selectedWord, setSelectedWord] = useState("");
  const [selectedSentence, setSelectedSentence] = useState("");
  const [selectedPosition, setSelectedPosition] = useState<number | null>(null);
  const wordCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedWord && wordCardRef.current) {
      wordCardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedWord, selectedPosition]);

  function handleStartReading() {
    setReaderText(text.trim());
    setSelectedWord("");
    setSelectedSentence("");
    setSelectedPosition(null);
  }

  function handleWordClick(word: string, sentence: string, position: number) {
    setSelectedWord(word);
    setSelectedSentence(sentence);
    setSelectedPosition(position);
  }

  return (
    <AppLayout>
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight">Zabanyar</h1>
          <p className="mt-3 text-muted">
            Learn English naturally, one sentence at a time.
          </p>
        </header>

        <Card>
          <h2 className="mb-2 text-xl font-semibold">English Reader</h2>
          <p className="mb-6 text-sm text-muted">
            Paste any English text from your book to get started.
          </p>

          <Textarea
            label="Your text"
            placeholder="Paste your English text here..."
            rows={7}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />

          <div className="mt-4 flex justify-end">
            <Button
              size="lg"
              disabled={!text.trim()}
              onClick={handleStartReading}
            >
              Start Reading
            </Button>
          </div>
        </Card>

        {readerText && (
          <Card className="mt-6">
            <h2 className="mb-4 text-lg font-semibold">Your Reading</h2>

            <ReaderText
              text={readerText}
              selectedPosition={selectedPosition}
              onWordClick={handleWordClick}
            />
          </Card>
        )}

        {selectedWord && (
          <div ref={wordCardRef} className="mt-6">
            <WordCardPanel
              key={selectedWord.toLowerCase()}
              data={{
                word: selectedWord,
                partOfSpeech: "",
                urduMeaning: "AI integration pending",
                simpleEnglishMeaning: "AI integration pending",
                contextualMeaning: selectedSentence,
                exampleSentence: selectedSentence,
              }}
            />
          </div>
        )}
      </main>
    </AppLayout>
  );
}

export default ReaderPage;
