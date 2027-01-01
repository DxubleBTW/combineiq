"use client";

import dynamic from "next/dynamic";

const FieldReplay = dynamic(() => import("./FieldReplay"), { ssr: false });

export default function FieldReplayWrapper() {
  return <FieldReplay />;
}
