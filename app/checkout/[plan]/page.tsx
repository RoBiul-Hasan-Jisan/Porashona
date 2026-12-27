import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { payAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { planById } from "@/lib/plans";
import { mockPaymentsOn } from "@/lib/server/billing";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Checkout({ params }: { params: Promise<{ plan: string }> }) {
  const plan = planById((await params).plan);
  if (!plan) notFound();
  const user = await requireUser(`/checkout/${plan.id}`);
  return (
    <div className="mx-auto max-w-md px-4 py-12"><Card className="space-y-4 p-6">
      <h1 className="text-2xl">{plan.name}</h1>
      <p>{plan.blurb}</p>
      <p className="flex justify-between border-y border-border py-3 font-bold"><span>{plan.days} days for {user.email}</span><span>৳{plan.price}</span></p>
      {mockPaymentsOn() ? (
        <form action={payAction} className="space-y-3">
          <input type="hidden" name="plan" value={plan.id} />
          <p className="rounded-xl bg-warn/15 p-3 text-sm text-warn">Test mode. No money is taken and access starts at once.</p>
          <Button type="submit" className="w-full">Pay ৳{plan.price} (test)</Button>
        </form>
      ) : <p className="rounded-xl bg-surface-2 p-3 text-sm">Online payment is not open yet. Please contact us to subscribe.</p>}
    </Card></div>
  );
}
