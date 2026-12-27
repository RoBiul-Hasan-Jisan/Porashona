import type { Metadata } from "next";
import { Runner } from "@/components/playground/runner";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "Code Playground" };
export default function Playground() {
  return <><PageHeader title="Code playground">Edit, run and experiment. Output is shown only for code that really ran.</PageHeader><Container className="py-8"><Runner /></Container></>;
}
