import Link from "next/link";
import { Mascot } from "@/components/shared/mascot";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <div className="px-4 py-24 text-center"><Mascot pose="dizzy" size={180} /><h1 className="text-2xl font-semibold">Page not found</h1><p className="mt-2 text-muted">That lesson or page does not exist.</p><Button asChild className="mt-6"><Link href="/courses">Browse courses</Link></Button></div>;
}
