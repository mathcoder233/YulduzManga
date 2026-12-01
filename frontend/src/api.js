const API = import.meta.env.VITE_API_URL ?? "https://yulduzmanga.onrender.com/mangas/";

async function req(path, opts) {
  const res = await fetch(API + path, opts);
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  return res.json().catch(() => null);
}

export const getMangas = (v) =>
  req(
    v.type === "search" ? `/search?query=${encodeURIComponent(v.q)}`
    : v.type === "genre" ? `/genre?genre=${encodeURIComponent(v.g)}`
    : "/"
  );
export const getManga = (id) => req(`/${encodeURIComponent(id)}`);
export const addManga = (body) =>
  req("/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export const deleteManga = (id) => req(`/${encodeURIComponent(id)}`, { method: "DELETE" });
