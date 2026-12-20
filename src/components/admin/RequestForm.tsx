"use client";

import { useActionState } from "react";
import { requestAccess, type Result } from "@/app/admin/actions";
import { btn, hint, input, label } from "./ui";

export default function RequestForm() {
  const [state, action, pending] = useActionState<Result | null, FormData>(requestAccess, null);
  return (
    <form action={action} className="mt-4">
      <label htmlFor="note" className={label}>
        What will you help with?
      </label>
      <p className={hint}>For example: &quot;Gauri, I post the class flyers&quot;.</p>
      <textarea id="note" name="note" maxLength={500} rows={3} className={input} />
      <button disabled={pending} className={`${btn} btn-ink mt-4`}>
        {pending ? "Sending" : "Send request"}
      </button>
      {state && (
        <p role="status" className={`mt-3 text-sm font-semibold ${state.ok ? "text-leaf" : "text-terra-deep"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
