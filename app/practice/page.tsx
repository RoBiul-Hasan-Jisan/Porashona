import type { Metadata } from "next";
import { PracticeLibrary } from "@/components/practice/library";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "Practice" };
export default function Practice() {
  return <><PageHeader title="Practice">Original problems across programming, DSA, OS and ML.</PageHeader><Container className="py-8"><PracticeLibrary /></Container></>;
}
