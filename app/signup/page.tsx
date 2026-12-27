import type { Metadata } from "next";
import { AuthForm } from "@/components/account/forms";
import { Mascot } from "@/components/shared/mascot";
import { DemoAccounts } from "@/components/account/demo";
import { demoMode } from "@/lib/server/demo";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <div className="mx-auto max-w-sm px-4 py-12 text-center"><Mascot pose="wave" size={120} /><h1 className="mb-6 text-2xl">Create account</h1>
    {demoMode() ? <DemoAccounts next={next ?? "/account"} /> : <Card className="p-6 text-left"><AuthForm mode="signup" next={next ?? "/account"} /></Card>}
    {!demoMode() && process.env.NODE_ENV !== "production" && <p className="mt-4 text-sm text-muted">Want one-click demo accounts? Stop the server and run <code>npm run demo</code>.</p>}</div>;
}
