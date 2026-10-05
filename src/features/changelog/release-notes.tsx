export function ReleaseNotes({ notes }: { notes: string }) {
  const blocks = notes.replace(/\r\n/g, "\n").split(/\n\s*\n/).filter((block) => block.trim());
  return (
    <div className="space-y-4 text-sm leading-7 text-muted [overflow-wrap:anywhere]">
      {blocks.map((block, index) => {
        const lines = block.trim().split("\n");
        const heading = lines.length === 1 ? lines[0].match(/^#{1,6}\s+(.+)$/) : null;
        if (heading) return <h3 key={index} className="font-semibold text-ink">{heading[1]}</h3>;
        if (lines.every((line) => /^[-*+]\s+/.test(line))) {
          return <ul key={index} className="list-disc space-y-2 pl-5">{lines.map((line, item) => <li key={item}>{line.replace(/^[-*+]\s+/, "")}</li>)}</ul>;
        }
        if (lines.every((line) => /^\d+\.\s+/.test(line))) {
          return <ol key={index} className="list-decimal space-y-2 pl-5">{lines.map((line, item) => <li key={item}>{line.replace(/^\d+\.\s+/, "")}</li>)}</ol>;
        }
        return <p key={index} className="whitespace-pre-line">{block.trim()}</p>;
      })}
    </div>
  );
}
