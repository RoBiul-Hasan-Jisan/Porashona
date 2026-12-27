"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { emptyProgress, localProgressStore as store } from "@/lib/services/progress";
import { mergeProgress } from "@/lib/utils/merge";

export interface Me { id: string; name: string; pro: boolean; admin: boolean }
const OWNER = "porashona.owner";

/** Who is signed in, re-checked on navigation. Also keeps progress saved to that account. */
export function useMe() {
  const path = usePathname(), [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let stale = false;
    fetch("/api/me").then((r) => r.json()).then((v) => { if (!stale) setMe(v); }).catch(() => {});
    return () => { stale = true; };
  }, [path]);
  useEffect(() => {
    if (!me?.id) return;
    let timer: ReturnType<typeof setTimeout>, off = () => {}, stale = false;
    const push = () => { void fetch("/api/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(store.get()) }).catch(() => {}); };
    fetch("/api/progress").then((r) => (r.ok ? r.json() : Promise.reject())).then((saved) => {
      if (stale) return;
      let owner: string | null = null;
      try { owner = localStorage.getItem(OWNER); localStorage.setItem(OWNER, String(me.id)); } catch {}
      // another account's progress on a shared computer is never merged into this one
      const local = owner && owner !== String(me.id) ? emptyProgress : store.get();
      store.set(mergeProgress(local, { ...emptyProgress, ...saved }));
      push();
      off = store.subscribe(() => { clearTimeout(timer); timer = setTimeout(push, 800); });
    }).catch(() => {});
    return () => { stale = true; clearTimeout(timer); off(); };
  }, [me?.id]);
  return me;
}
export function forgetLocalProgress() {
  store.set(emptyProgress);
  try { localStorage.removeItem(OWNER); } catch {}
}
