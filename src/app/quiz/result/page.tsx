import { Suspense } from "react";
import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "Your saint match",
  robots: { index: false, follow: true },
};

export default function ResultPage() {
  return (
    <main id="main">
      <Suspense fallback={<p className="page-width py-20" role="status">Preparing your result…</p>}>
        <ResultView />
      </Suspense>
    </main>
  );
}
