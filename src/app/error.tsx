"use client";

import { Note, PageBody, PageHero } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <PageHero title="Something went wrong" sub="The archive could not be reached. It may be waking up." />
      <PageBody>
        <Note>Try again in a moment.</Note>
        <button
          type="button"
          onClick={reset}
          className="min-h-14 cursor-pointer self-start rounded-xl border-0 bg-accent px-7 font-bold text-onaccent"
        >
          Try again
        </button>
      </PageBody>
    </>
  );
}
