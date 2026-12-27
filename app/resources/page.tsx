import type { Metadata } from "next";
import { ContributionForm, ResourceLibrary } from "@/components/shared/resource-library";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "Resources" };
export default function Resources() {
  return <><PageHeader title="Resources">References, books, project ideas and trusted external material.</PageHeader><Container className="space-y-12 py-8"><ResourceLibrary /><ContributionForm /></Container></>;
}
