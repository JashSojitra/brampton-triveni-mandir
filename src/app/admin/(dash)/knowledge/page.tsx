import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import KnowledgePanel from "@/components/admin/KnowledgePanel";
import { q } from "@/lib/db";
import { knowledgeText, SECTIONS, syncKnowledge, type KnowledgeRow } from "@/lib/knowledge";
import { torontoToday } from "@/lib/content";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "AI knowledge" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="admin">
        {async () => {
          const keys = await syncKnowledge();
          const rows = await q<KnowledgeRow>(
            `SELECT id, section, title, body, auto_key, edited, enabled, to_char(expires_on, 'YYYY-MM-DD') AS expires_on, updated_at::text FROM knowledge ORDER BY sort, title`,
          );
          const preview = await knowledgeText();
          return (
            <>
              <h1 className={h1}>AI knowledge</h1>
              <p className="mb-8 mt-2 max-w-2xl text-ink/70">
                The facts the website&apos;s AI assistant answers from. Most of it writes itself from your events, classes, timers and pages, and updates whenever you change them. Fix anything that reads wrong, switch off what it shouldn&apos;t say, and add answers to questions people ask often.
              </p>
              <KnowledgePanel
                rows={rows}
                liveKeys={keys}
                sections={[...SECTIONS]}
                preview={preview}
                today={torontoToday()}
                aiOn={Boolean(process.env.ANTHROPIC_API_KEY)}
              />
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
