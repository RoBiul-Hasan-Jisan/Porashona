import type { Metadata } from "next";
import { RoadmapList } from "@/components/roadmaps/list";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "Learning Roadmaps" };
export default function Roadmaps() {
  return <><PageHeader title="Learning roadmaps">Pick a goal and follow the steps in order. Hour estimates are rough guides.</PageHeader><Container className="py-8"><RoadmapList /></Container></>;
}
