"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function BlogStatusControl({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function update(next: string) {
    setBusy(true);
    try {
      const response = await fetch(`/api/content/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update post.");
      router.refresh();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Could not update post.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <select
      className="select-compact"
      value={status}
      disabled={busy}
      onChange={(event) => update(event.target.value)}
      aria-label="Update blog publication status"
    >
      <option value="DRAFT">Draft</option>
      <option value="PUBLISHED">Published</option>
      <option value="ARCHIVED">Archived</option>
    </select>
  );
}
