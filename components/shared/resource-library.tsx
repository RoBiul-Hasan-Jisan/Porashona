"use client";
import { ExternalLink, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, field, Input, Select } from "@/components/ui/primitives";
import { resourceCategories, resources } from "@/lib/data/resources";
import { CopyButton } from "./copy-button";

export function ResourceLibrary() {
  const [q, setQ] = useState(""), [cat, setCat] = useState("All");
  const list = resources.filter((r) => (cat === "All" || r.category === cat) && `${r.title} ${r.description} ${r.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-52 flex-1 flex-col gap-1 text-xs font-medium text-muted">Search resources<Input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="text-fg" /></label>
        <Select label="Category" value={cat} onChange={setCat} options={["All", ...resourceCategories]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((r) => (
        <Card key={r.id} className="flex flex-col p-4"><p className="text-xs text-muted">{r.category}</p><h2 className="font-semibold">{r.title}</h2><p className="mt-1 text-sm text-muted">{r.description}</p>
          <div className="mt-3 flex flex-wrap gap-1">{r.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
          {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="mt-auto flex items-center gap-1 pt-3 text-sm text-primary underline">Open <ExternalLink className="size-3.5" /></a>}
        </Card>))}</div>
      {!list.length && <EmptyState title="Nothing here yet">No reviewed item matches. You can suggest one below.</EmptyState>}
    </div>
  );
}

interface Draft { id: number; type: string; subject: string; details: string }
const KEY = "porashona.contributions";
export function ContributionForm() {
  const [drafts, setDrafts] = useState<Draft[]>([]), [type, setType] = useState("Suggest a resource"), [subject, setSubject] = useState(""), [details, setDetails] = useState(""), [note, setNote] = useState("");
  useEffect(() => { try { setDrafts(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch {} }, []);
  const save = (d: Draft[]) => { setDrafts(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || details.trim().length < 10) return setNote("Add a subject and at least 10 characters of detail.");
    save([{ id: Date.now(), type, subject: subject.trim(), details: details.trim() }, ...drafts]); setSubject(""); setDetails(""); setNote("Saved as a draft on this device. It has not been sent anywhere.");
  };
  return (
    <Card className="p-5" >
      <h2 id="contribute" className="scroll-mt-20 text-xl font-semibold">Contribute</h2>
      <p className="text-sm text-muted">Submissions need review before publication. A submission server is not connected yet, so drafts stay in your browser; copy one to share it with the maintainers.</p>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <Select label="Type" value={type} onChange={setType} options={["Suggest a resource", "Report an incorrect explanation", "Improve a lesson"]} />
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Subject or lesson<Input value={subject} onChange={(e) => setSubject(e.target.value)} className="text-fg" maxLength={120} /></label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Details<textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={4} maxLength={2000} className={`${field} h-auto py-2 text-fg`} /></label>
        <div><Button type="submit">Save draft</Button></div>
      </form>
      {note && <p role="status" className="mt-2 text-sm">{note}</p>}
      <ul className="mt-4 space-y-2">{drafts.map((d) => <li key={d.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3 text-sm"><span className="min-w-40 flex-1"><b>{d.type}:</b> {d.subject}</span><Badge tone="Medium">Draft, not sent</Badge><CopyButton text={`${d.type}\n${d.subject}\n\n${d.details}`} /><Button size="icon" variant="ghost" aria-label="Delete draft" onClick={() => save(drafts.filter((x) => x.id !== d.id))}><Trash2 /></Button></li>)}</ul>
    </Card>
  );
}
