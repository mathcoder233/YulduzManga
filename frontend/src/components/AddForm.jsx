import { useState } from "react";
import * as api from "../api";

const FIELDS = [
  ["title", "Title", true],
  ["author", "Author", true],
  ["description", "Description", false],
  ["chapters", "Chapters", false],
];

export default function AddForm({ onAdded, onError }) {
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f));
    setBusy(true);
    try {
      await api.addManga({
        title: d.title.trim(),
        author: d.author.trim(),
        description: d.description.trim(),
        chapters: Number(d.chapters) || 0,
      });
      f.reset();
      onAdded();
    } catch (err) {
      onError("Could not add: " + err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2.5 rounded-2xl border border-line bg-panel p-5">
      <h2 className="font-semibold">Add manga</h2>
      {FIELDS.map(([name, label, required]) => (
        <div key={name} className="flex flex-col gap-1.5">
          <label htmlFor={`f-${name}`} className="text-xs font-semibold text-mute">{label}</label>
          <input
            id={`f-${name}`}
            name={name}
            required={required}
            className="field"
            type={name === "chapters" ? "number" : "text"}
            min={name === "chapters" ? 0 : undefined}
            defaultValue={name === "chapters" ? 0 : undefined}
          />
        </div>
      ))}
      <button className="btn btn-p mt-1 flex-none" type="submit" disabled={busy}>
        {busy ? "Adding…" : "Add manga"}
      </button>
    </form>
  );
}
