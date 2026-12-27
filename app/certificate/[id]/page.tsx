import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/account/print";
import { Mascot } from "@/components/shared/mascot";
import { getCourse } from "@/lib/data/courses";
import { getAttempt, questionsOf } from "@/lib/server/exams";
import { findUser } from "@/lib/server/users";

export const metadata: Metadata = { title: "Certificate", robots: { index: false } };
/** Public on purpose: anyone given the link can check that the certificate is real. */
export default async function Certificate({ params }: { params: Promise<{ id: string }> }) {
  const a = await getAttempt((await params).id);
  if (!a?.passed) notFound();
  const name = (await findUser(a.userId))?.name;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 text-center">
      <div className="rounded-3xl border-8 border-double border-primary bg-surface p-8 sm:p-12">
        <Mascot pose="trophy" size={120} />
        <p className="font-bold text-primary">Porashona CSE</p>
        <h1 className="mt-2 text-3xl">Certificate of completion</h1>
        <p className="mt-6 text-muted">This confirms that</p><p className="mt-1 text-2xl font-extrabold">{name}</p>
        <p className="mt-4 text-muted">passed the course exam in</p><p className="mt-1 text-xl font-extrabold">{getCourse(a.course)?.title}</p>
        <p className="mt-4">Score {a.score} of {questionsOf(a).length} · {new Date(a.finished!).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Asia/Dhaka" })}</p>
        <p className="mt-6 text-xs text-muted">Certificate ID {a._id}. This is not an academic or accredited qualification.</p>
      </div>
      <PrintButton />
    </div>
  );
}
