import type { Metadata } from "next";
import ReportClient from "./ReportClient";

export const metadata: Metadata = {
  title: "Class Report · CombineIQ",
  description: "Statistical summary of each NFL draft class's Combine-to-game-speed transfer.",
};

export default function ReportPage() {
  return <ReportClient />;
}
