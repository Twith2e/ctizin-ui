"use client";

import { Container, Note, Section } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container>
    <Section title="Something went wrong" hint="The archive could not be reached.">
      <Note>Try again in a moment.</Note>
      <button
        type="button"
        onClick={reset}
        className="min-h-14 cursor-pointer rounded-xl bg-accent px-7 font-bold text-onaccent md:self-start"
      >
        Try again
      </button>
    </Section>
    </Container>
  );
}
