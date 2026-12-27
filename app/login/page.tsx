import type { Metadata } from "next";
import { AuthForm } from "@/components/account/forms";
import { Mascot } from "@/components/shared/mascot";
import { DemoAccounts } from "@/components/account/demo";
import { SeededAccounts } from "@/components/account/seeded";
import { seededPassword } from "@/lib/server/seeded";
import { demoMode } from "@/lib/server/demo";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const seeded = demoMode() ? null : seededPassword();
  return <div className="mx-auto max-w-sm px-4 py-12 text-center"><Mascot pose="wave" size={120} /><h1 className="mb-6 text-2xl">Sign in</h1>
    {seeded && <SeededAccounts password={seeded} next={next ?? "/account"} />}
    {demoMode() ? <DemoAccounts next={next ?? "/account"} /> : <Card className="p-6 text-left"><AuthForm mode="login" next={next ?? "/account"} /></Card>}
    {!demoMode() && !seeded && process.env.NODE_ENV !== "production" && <p className="mt-4 text-sm text-muted">To list demo accounts here, run <code>npm run seed</code> and reload this page.</p>}</div>;
}
