interface ReaderTextProps {
  text: string;
  selectedPosition: number | null;
  onWordClick: (word: string, sentence: string, position: number) => void;
}

const wordPattern = /^[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*$/u;

function getSentenceAt(text: string, position: number): string {
  const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [];

  let currentPosition = 0;

  for (const sentence of sentences) {
    const endPosition = currentPosition + sentence.length;

    if (position >= currentPosition && position < endPosition) {
      return sentence.trim();
    }

    currentPosition = endPosition;
  }

  return text.trim();
}

function ReaderText({ text, selectedPosition, onWordClick }: ReaderTextProps) {
  const parts = text.split(/([\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*)/gu);

  const positionedParts = parts.reduce<{ part: string; position: number }[]>(
    (result, part) => {
      const previous = result[result.length - 1];
      const position = previous ? previous.position + previous.part.length : 0;

      result.push({ part, position });

      return result;
    },
    [],
  );

  return (
    <p className="whitespace-pre-wrap text-base leading-9">
      {positionedParts.map(({ part, position }, index) => {
        if (wordPattern.test(part)) {
          const isSelected = position === selectedPosition;

          return (
            <button
              key={index}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                onWordClick(part, getSentenceAt(text, position), position)
              }
              className={`rounded-sm text-inherit transition-colors hover:bg-brand-100 hover:text-brand-700 focus-visible:bg-brand-100 ${
                isSelected ? "bg-brand-100 font-medium text-brand-700" : ""
              }`}
            >
              {part}
            </button>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </p>
  );
}

export default ReaderText;
