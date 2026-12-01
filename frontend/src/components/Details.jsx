import { useEffect, useRef, useState } from "react";
import * as api from "../api";

export default function Details({ id, onClose }) {
  const ref = useRef(null);
  const [m, setM] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
    let off = false;
    api.getManga(id).then((d) => !off && setM(d)).catch((e) => !off && setErr(e.message));
    return () => { off = true; };
  }, [id]);

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-panel p-6 text-fg backdrop:bg-black/60">
      {err ? (
        <p className="text-[#ff8a7a]">Could not load details ({err}).</p>
      ) : !m ? (
        <p className="text-mute">Loading…</p>
      ) : (
        <>
          <h2 className="font-head text-2xl font-bold">{m.title}</h2>
          <p className="mt-1 text-sm text-mute">{m.author} · {m.chapters} chapters</p>
          <p className="mt-4 text-sm leading-relaxed">{m.description || "No description."}</p>
        </>
      )}
      <button className="btn mt-5 w-full" onClick={() => ref.current.close()}>Close</button>
    </dialog>
  );
}
