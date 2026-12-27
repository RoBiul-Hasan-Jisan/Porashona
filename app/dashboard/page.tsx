import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/dashboard";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };
export default function DashboardPage() {
  return <><PageHeader title="Your dashboard">Progress is kept in this browser, and saved to your account when you are signed in.</PageHeader><Container className="py-8"><Dashboard /></Container></>;
}
