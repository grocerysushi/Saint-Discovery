import type { Metadata } from "next";
import { QUIZ_CLUSTERS, QUIZ_QUESTIONS } from "@/lib/quiz";
import { QuizExperience } from "@/components/quiz/QuizExperience";
import { getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import {
  SHARE_FALLBACK_SAINT,
  breadcrumbJsonLd,
  serializeJsonLd,
  socialMetadata,
  webPageJsonLd,
} from "@/lib/seo";

const TITLE = "The saint quiz";
const DESCRIPTION =
  "Answer " +
  QUIZ_QUESTIONS.length +
  " short questions and meet a saint whose life, struggles and gifts resemble your own.";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getSaintBySlug(SHARE_FALLBACK_SAINT);
  const artwork = hero ? plateFor(hero) : null;
  return {
    title: TITLE,
    description: DESCRIPTION,
    ...socialMetadata({
      title: TITLE,
      description: DESCRIPTION,
      path: "/quiz",
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
    }),
  };
}

export default function QuizPage() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            webPageJsonLd({ name: TITLE, description: DESCRIPTION, path: "/quiz" }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: TITLE, path: "/quiz" },
            ]),
          ]),
        }}
      />
      <QuizExperience questions={QUIZ_QUESTIONS} clusters={QUIZ_CLUSTERS} />
    </main>
  );
}
