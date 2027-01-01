import type { Metadata } from "next";
import PredictClient from "./PredictClient";

export const metadata: Metadata = {
  title: "Predict · CombineIQ",
  description: "Project an NFL prospect's game speed from their Combine measurables.",
};

export default function PredictPage() {
  return <PredictClient />;
}
