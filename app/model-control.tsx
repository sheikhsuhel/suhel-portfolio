"use client";

import { useEffect, useState } from "react";
import { modelAvailability, prepareModel } from "./content/assistant";
import type { Language } from "./content/language";

export function ModelControl({onReady,language}: {onReady: (ready: boolean) => void; language: Language}) {
  const bn = language === "bn";
  const [status, setStatus] = useState("checking");
  const [progress, setProgress] = useState(0);
  useEffect(() => { void modelAvailability().then(setStatus).catch(() => setStatus("unavailable")); }, []);
  useEffect(() => { onReady(status === "available"); }, [status, onReady]);
  async function enable() {
    setStatus("preparing");
    try { await prepareModel(setProgress); setStatus("available"); }
    catch { setStatus("retry"); }
  }
  if (status === "downloadable" || status === "downloading" || status === "retry") {
    return <div><p>{bn ? "ইংরেজি উত্তরের জন্য ব্রাউজারে একটি AI মডেল ডাউনলোড করতে পারেন। এতে ডেটা ও ডিভাইসের জায়গা লাগবে।" : "Your browser can download a local language model to summarize English sources. This uses device storage and data."}</p>
      <button type="button" className="button button-secondary" onClick={enable}>{status === "retry"
        ? (bn ? "আবার ডাউনলোড করুন" : "Retry model download")
        : (bn ? "ডিভাইসে AI চালু করুন" : "Enable on-device AI")}</button></div>;
  }
  if (status === "preparing") return <p role="status">{bn ? "ডিভাইসে মডেল প্রস্তুত হচ্ছে" : "Preparing the on-device model"} · {progress}%</p>;
  if (status === "available") return <p>{bn ? "ডিভাইসে ইংরেজি উত্তরের জন্য AI প্রস্তুত।" : "On-device AI is ready."}</p>;
  return null;
}
