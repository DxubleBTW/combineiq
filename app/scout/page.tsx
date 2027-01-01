import type { Metadata } from "next";
import ScoutClient from "./ScoutClient";

export const metadata: Metadata = {
  title: "Scout · CombineIQ",
  description: "Explore and compare NFL prospect Combine data interactively.",
};

export default function ScoutPage() {
  return <ScoutClient />;
}
