"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
type Category = { id: string; name: string };
export default function BlogCreateForm({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create post.");
      setMessage("Draft saved.");
      event.currentTarget.reset();
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not create post.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <div className="field-group">
        <label className="field-label">Title</label>
        <input className="field-input" name="title" required minLength={5} />
      </div>
      <div className="field-group">
        <label className="field-label">Excerpt</label>
        <textarea
          className="field-textarea"
          name="excerpt"
          required
          minLength={20}
        />
      </div>
      <div className="field-group">
        <label className="field-label">Category</label>
        <select
          className="field-select"
          name="categoryId"
          required
          defaultValue=""
        >
          <option disabled value="">
            Select category
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field-group">
        <label className="field-label">Article body</label>
        <textarea
          className="field-textarea"
          style={{ minHeight: 150 }}
          name="content"
          required
          minLength={80}
        />
      </div>
      <button className="btn" disabled={busy} type="submit">
        {busy ? "Saving…" : "Save as draft"}
      </button>
      {message && (
        <p
          className={message.includes("saved") ? "form-success" : "form-error"}
        >
          {message}
        </p>
      )}
    </form>
  );
}
