import type { Metadata } from "next";
import SummaryClient from "./SummaryClient";

export const metadata: Metadata = {
  title: "Summary · CombineIQ",
  description: "One-page visual summary of all research findings.",
};

export default function SummaryPage() {
  return <SummaryClient />;
}
