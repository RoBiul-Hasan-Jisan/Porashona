import Link from "next/link";
import { T } from "@/components/shared/language";
import { lessonsOf } from "@/lib/data/courses";
import type { Course } from "@/lib/types";

const covers = ["bg-[#ffb23e]", "bg-[#7750d5]", "bg-[#c3adff]", "bg-[#f49a3d]", "bg-[#e7c9ff]", "bg-[#ffd66a]"];
const colorOf = (slug: string) => covers[[...slug].reduce((s, ch) => s + ch.charCodeAt(0), 0) % covers.length];

/** A course drawn as a book: spine on the left, page edges on the right, standing on a shelf. */
export function CourseCard({ course, color }: { course: Course; color?: number }) {
  const n = lessonsOf(course).length;
  return (
    <div className="shelf-slot">
      <Link href={`/courses/${course.slug}`} className="relative flex w-full max-w-52 flex-col text-[#21143d] transition duration-200 hover:-translate-y-2 hover:-rotate-2">
        <span aria-hidden className="absolute inset-y-1.5 -right-2 w-4 rounded-r-lg bg-[repeating-linear-gradient(90deg,#fffaf0_0_2px,#e2d3b5_2px_3px)]" />
        <span className={`relative flex min-h-72 flex-1 flex-col overflow-hidden rounded-l-md rounded-r-2xl p-3 pl-7 shadow-lg shadow-black/25 ${color === undefined ? colorOf(course.slug) : covers[color % covers.length]}`}>
          <span aria-hidden className="absolute inset-y-0 left-0 w-3.5 bg-black/15" />
          <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-white/50" />
          <span className="text-xs font-bold">{course.level}</span>
          <h3 className="mt-2 text-base leading-tight">{course.title}</h3>
          <p className="mt-2 line-clamp-5 text-xs font-semibold"><T {...course.summary} /></p>
          <span className="mt-auto pt-3 text-xs font-bold">{n} {n === 1 ? "lesson" : "lessons"} · {course.hours} {course.hours === 1 ? "hr" : "hrs"}</span>
        </span>
      </Link>
    </div>
  );
}
