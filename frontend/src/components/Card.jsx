const COVERS = ["#3B4A6B", "#6B3B4F", "#3B6B5C", "#6B5A3B", "#4F3B6B", "#3B5F6B", "#6B433B", "#4A6B3B"];

export default function Card({ m, onView, onDelete }) {
  const bg = COVERS[Math.abs(Number(m.id) || 0) % COVERS.length];
  return (
    <article className="flex gap-3 overflow-hidden rounded-2xl border border-line bg-panel p-2.5 sm:flex-col sm:gap-0 sm:p-0">
      <div
        className="flex min-h-24 w-[72px] shrink-0 items-center justify-center rounded-lg font-head text-3xl font-bold text-white sm:aspect-[3/4] sm:w-full sm:rounded-none sm:text-6xl"
        style={{ background: bg }}
        aria-hidden="true"
      >
        {(m.title || "?").trim().charAt(0).toUpperCase()}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:p-3">
        <h3 className="truncate font-semibold">{m.title}</h3>
        <p className="truncate text-sm text-mute">{m.author} · Ch. {m.chapters}</p>
        <div className="mt-2 flex gap-2">
          <button className="btn" onClick={() => onView(m.id)}>Details</button>
          <button className="btn btn-d" onClick={() => onDelete(m.id)}>Delete</button>
        </div>
      </div>
    </article>
  );
}
