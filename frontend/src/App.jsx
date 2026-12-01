import { useEffect, useRef, useState } from "react";
import * as api from "./api";
import Card from "./components/Card";
import Details from "./components/Details";
import AddForm from "./components/AddForm";

const GENRES = ["Action", "Romance", "Fantasy", "Comedy", "Drama", "Horror"];

export default function App() {
  const [view, setView] = useState({ type: "all" });
  const [q, setQ] = useState("");
  const [list, setList] = useState([]);
  const [state, setState] = useState("loading"); // loading | ok | error
  const [msg, setMsg] = useState("");
  const [tick, setTick] = useState(0);
  const [detailId, setDetailId] = useState(null);
  const [toast, setToast] = useState("");
  const searchRef = useRef(null);
  const addRef = useRef(null);
  const toastTimer = useRef();

  useEffect(() => {
    let off = false;
    setState("loading");
    setMsg("");
    const slow = setTimeout(() => setMsg("Waking up the server. The first load can take up to a minute."), 3000);
    api.getMangas(view)
      .then((d) => { if (!off) { setList(Array.isArray(d) ? d : []); setMsg(""); setState("ok"); } })
      .catch((e) => { if (!off) { setMsg(e.message); setState("error"); } })
      .finally(() => clearTimeout(slow));
    return () => { off = true; clearTimeout(slow); };
  }, [view, tick]);

  const notify = (t) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2500);
  };
  const reload = () => setTick((t) => t + 1);
  const top = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const nav = {
    home: () => { setQ(""); setView({ type: "all" }); top(); },
    search: () => { top(); searchRef.current?.focus(); },
    add: () => {
      addRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      addRef.current?.querySelector("input")?.focus({ preventScroll: true });
    },
  };

  const remove = async (id) => {
    if (!confirm("Delete this manga?")) return;
    try { await api.deleteManga(id); notify("Manga deleted"); reload(); }
    catch (e) { notify("Could not delete: " + e.message); }
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const t = q.trim();
    setView(t ? { type: "search", q: t } : { type: "all" });
  };

  const activeGenre = view.type === "genre" ? view.g : view.type === "all" ? "" : null;
  const featured = list[0];

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r border-line p-3 md:sticky md:top-0 md:flex md:h-screen">
        <div className="px-3 pb-5 pt-1 font-head text-xl font-bold">Yulduz Manga</div>
        <button className="nav" onClick={nav.home}>Home</button>
        <button className="nav" onClick={nav.search}>Search</button>
        <div className="flex-1" />
        <button className="btn btn-p flex-none" onClick={nav.add}>Add manga</button>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-28 pt-4 md:px-8 md:pb-10 md:pt-6">
        <header className="mb-4 md:hidden">
          <span className="font-head text-lg font-bold">Yulduz Manga</span>
        </header>

        <form onSubmit={submitSearch} className="flex max-w-xl gap-3" role="search">
          <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} className="field" type="search" aria-label="Search manga by title" placeholder="Search by title" />
          <button className="btn btn-p max-w-28" type="submit">Search</button>
        </form>

        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {["", ...GENRES].map((g) => (
            <button key={g} className="chip" aria-pressed={activeGenre === g}
              onClick={() => setView(g ? { type: "genre", g } : { type: "all" })}>
              {g || "All"}
            </button>
          ))}
        </div>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.618fr_1fr]">
          <div className="flex min-h-40 flex-col justify-end gap-2 rounded-2xl bg-[#6B3B4F] p-5 md:min-h-56 md:p-7">
            {featured ? (
              <>
                <span className="text-xs font-semibold text-[#F3D9E0]">Featured</span>
                <h2 className="font-head text-2xl font-bold text-white md:text-3xl">{featured.title}</h2>
                <p className="line-clamp-2 max-w-lg text-sm text-[#F3D9E0]">{featured.description}</p>
                <button className="btn mt-2 max-w-40 flex-none" onClick={() => setDetailId(featured.id)}>Details</button>
              </>
            ) : (
              <p className="text-sm text-[#F3D9E0]">{state === "loading" ? "Loading…" : "Nothing here yet. Add the first manga with the form."}</p>
            )}
          </div>
          <div ref={addRef} className="flex">
            <AddForm onAdded={() => { notify("Manga added"); setQ(""); setView({ type: "all" }); }} onError={notify} />
          </div>
        </section>

        <h2 className="mb-3 mt-8 text-lg font-semibold">All manga</h2>
        <p className="mb-3 min-h-5 text-sm text-mute" role="status">{state === "loading" ? msg || "Loading…" : ""}</p>
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-6">
          {state === "loading" && Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-panel sm:h-80" />
          ))}
          {state === "error" && (
            <div className="col-span-full rounded-2xl border border-line bg-panel p-6">
              <p className="text-[#ff8a7a]">Could not load manga ({msg}).</p>
              <button className="btn mt-3 max-w-32" onClick={reload}>Try again</button>
            </div>
          )}
          {state === "ok" && (list.length
            ? list.map((m) => <Card key={m.id} m={m} onView={setDetailId} onDelete={remove} />)
            : <p className="col-span-full rounded-2xl border border-line bg-panel p-6 text-mute">No manga found.</p>)}
        </section>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-ink md:hidden" aria-label="Main">
        {["home", "search", "add"].map((k) => (
          <button key={k} className="nav flex-1 justify-center rounded-none py-4 capitalize" onClick={nav[k]}>{k}</button>
        ))}
      </nav>

      {detailId != null && <Details key={detailId} id={detailId} onClose={() => setDetailId(null)} />}

      <div className={`pointer-events-none fixed bottom-20 left-1/2 z-20 -translate-x-1/2 rounded-xl bg-fg px-4 py-2 text-sm font-semibold text-ink transition-opacity md:bottom-6 ${toast ? "opacity-100" : "opacity-0"}`} role="status">
        {toast}
      </div>
    </div>
  );
}
