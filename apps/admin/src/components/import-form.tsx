"use client";

import { useState } from "react";

export function ImportForm() {
  const [format, setFormat] = useState<"csv" | "json">("json");
  const [payload, setPayload] = useState("[]");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Staging import…");
    const response = await fetch("/api/imports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ format, payload }),
    });
    const result = (await response.json()) as { batchId?: string; error?: string; rows?: number; blocked?: number };
    if (!response.ok) return setMessage(result.error ?? "Import failed.");
    setMessage(`Staged ${result.rows} rows (${result.blocked} blocked) in batch ${result.batchId?.slice(0, 8)}. Refresh to view it.`);
  }

  return (
    <form className="importForm" onSubmit={submit}>
      <label>Format<select value={format} onChange={(event) => setFormat(event.target.value as "csv" | "json")}><option value="json">JSON array</option><option value="csv">CSV</option></select></label>
      <label>Candidate payload<textarea rows={10} value={payload} onChange={(event) => setPayload(event.target.value)} spellCheck={false} /></label>
      <button className="button" type="submit">Stage import</button>
      <p aria-live="polite">{message}</p>
    </form>
  );
}
