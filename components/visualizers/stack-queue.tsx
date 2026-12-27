"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function StackQueueVisualizer() {
  const [items, setItems] = useState([{ id: 1 }, { id: 2 }, { id: 3 }]), [next, setNext] = useState(4), [log, setLog] = useState("Try both removals and compare which item leaves.");
  const add = () => { if (items.length >= 8) return setLog("The demo holds 8 items."); setItems([...items, { id: next }]); setLog(`Added ${next} at the back (top).`); setNext(next + 1); };
  const remove = (end: "stack" | "queue") => {
    if (!items.length) return setLog("Underflow: there is nothing to remove.");
    const gone = end === "stack" ? items[items.length - 1] : items[0];
    setItems(end === "stack" ? items.slice(0, -1) : items.slice(1));
    setLog(end === "stack" ? `pop() removed ${gone.id}, the newest item.` : `dequeue() removed ${gone.id}, the oldest item.`);
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><Button size="sm" onClick={add}>Add item</Button><Button size="sm" variant="outline" onClick={() => remove("stack")}>Pop (stack)</Button><Button size="sm" variant="outline" onClick={() => remove("queue")}>Dequeue (queue)</Button></div>
      <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-lg bg-surface-2 p-3">
        <span className="text-xs text-muted">front</span>
        <AnimatePresence mode="popLayout">{items.map((i) => <motion.span layout key={i.id} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="grid size-10 place-items-center rounded-md bg-primary font-semibold text-primary-fg">{i.id}</motion.span>)}</AnimatePresence>
        <span className="text-xs text-muted">back / top</span>
      </div>
      <p aria-live="polite" className="text-sm">{log}</p>
    </div>
  );
}
