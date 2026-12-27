import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseExplorer } from "@/components/courses/explorer";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "Explore Courses" };
export default function Courses() {
  return <><PageHeader title="Explore courses">Programming languages, DSA, operating systems and machine learning.</PageHeader>
    <Container className="py-8"><Suspense fallback={<p className="text-muted">Loading courses…</p>}><CourseExplorer /></Suspense></Container></>;
}
