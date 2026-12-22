import { Fragment } from "react";

// A small, safe reader for story text: blank lines make paragraphs, "## " headings,
// "- " lists, **bold** and [links](https://...). No HTML is ever passed through.

function inline(text: string, key: string) {
  const out: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|mailto:[^\s)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}b${i++}`}>{m[1]}</strong>);
    else
      out.push(
        <a key={`${key}a${i++}`} href={m[3]} className="link-underline font-semibold text-terra-deep" {...(/^https?:/.test(m[3]) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {m[2]}
        </a>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function StoryBody({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-5 text-[1.12rem] leading-[1.75] text-ink/85">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i} className="font-display t-3 !mt-10 text-ink">{inline(b.slice(3), `h${i}`)}</h2>;
        const lines = b.split("\n");
        if (lines.every((l) => /^[-*] /.test(l)))
          return (
            <ul key={i} className="list-disc space-y-1.5 pl-6 marker:text-terra">
              {lines.map((l, j) => <li key={j}>{inline(l.slice(2), `l${i}-${j}`)}</li>)}
            </ul>
          );
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l, `p${i}-${j}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
