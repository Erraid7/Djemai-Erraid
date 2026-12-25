import { useMemo } from "react";
import { cn } from "@/lib/utils";

// One pass over a line. Strings match first, and a trailing ":" makes one a
// key, so numbers and punctuation inside a string are never coloured.
const TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\b(null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function tokenize(line: string) {
  const out: { text: string; cls: string }[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), cls: "json-punct" });
    if (m[1] !== undefined) {
      out.push({ text: m[1], cls: m[2] === undefined ? "json-string" : "json-key" });
      if (m[2] !== undefined) out.push({ text: m[2], cls: "json-punct" });
    } else {
      const cls = m[3] ? "json-boolean" : m[4] ? "json-null" : "json-number";
      out.push({ text: m[0], cls });
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last), cls: "json-punct" });
  return out;
}

export function Json({ value, className }: { value: unknown; className?: string }) {
  const lines = useMemo(() => (JSON.stringify(value, null, 2) ?? "").split("\n"), [value]);
  return (
    <pre dir="ltr" className={cn("text-[13px] leading-relaxed break-words whitespace-pre-wrap", className)}>
      {lines.map((line, i) => (
        <span key={i} className="block">
          {tokenize(line).map((token, k) => (
            <span key={k} className={token.cls}>
              {token.text}
            </span>
          ))}
        </span>
      ))}
    </pre>
  );
}
