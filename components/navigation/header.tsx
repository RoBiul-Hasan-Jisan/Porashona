"use client";
import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/shared/language";
import { Mascot } from "@/components/shared/mascot";
import { useMe } from "@/components/account/sync";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const links = [
  ["/courses", "Explore Courses", "কোর্সসমূহ"], ["/roadmaps", "Learning Roadmaps", "রোডম্যাপ"], ["/practice", "Practice", "অনুশীলন"],
  ["/exams", "Exams", "পরীক্ষা"], ["/playground", "Playground", "প্লেগ্রাউন্ড"], ["/resources", "Resources", "রিসোর্স"], ["/about", "About", "আমাদের কথা"],
] as const;

export function Header() {
  const path = usePathname(), { lang, setLang } = useLanguage(), [open, setOpen] = useState(false), me = useMe();
  useEffect(() => setOpen(false), [path]);
  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("porashona.theme", dark ? "dark" : "light"); } catch {}
    window.dispatchEvent(new Event("themechange"));
  };
  const nav = links.map(([href, en, bn]) => (
    <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}
      className={cn("rounded-md px-2.5 py-2 text-sm whitespace-nowrap hover:bg-surface-2", path.startsWith(href) ? "font-medium text-primary" : "text-muted")}>
      {lang === "bn" ? bn : en}
    </Link>
  ));
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/92 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" aria-label="Porashona home" className="group mr-3 flex shrink-0 items-center gap-2.5 rounded-2xl px-1 py-1">
          <Mascot pose="wave" size={42} className="transition-transform group-hover:scale-105" />
          <span className="flex flex-col leading-none">
            <span className="brand-wordmark text-[1.35rem] font-black text-primary">Porashona</span>
            <span className="mt-1 text-[9px] font-extrabold tracking-[0.2em] text-brand-orange-ink">CSE LEARNING</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center xl:flex">{nav}</nav>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setLang(lang === "en" ? "bn" : "en")} aria-label="Switch language">{lang === "en" ? "বাংলা" : "English"}</Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle dark mode"><Sun className="hidden dark:block" /><Moon className="dark:hidden" /></Button>
          <Button asChild size="sm" className="max-w-36"><Link href={me ? "/account" : "/login"}><span className="truncate">{me ? me.name.split(" ")[0] : lang === "bn" ? "সাইন ইন" : "Sign in"}</span></Link></Button>
          <Button variant="ghost" size="icon" className="xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu">{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open && <nav id="mobile-nav" aria-label="Mobile" className="flex flex-col border-t border-border px-4 py-3 xl:hidden">{nav}
        <Link href="/dashboard" className="rounded-md px-2.5 py-2 text-sm font-medium text-primary">{lang === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}</Link></nav>}
    </header>
  );
}
