import { Support } from "@/components/Support";
import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "Your saint match",
  robots: { index: false, follow: true },
};

export default function ResultPage() {
  return (
    <main id="main">
      <ResultView support={<Support />} />
    </main>
  );
}
