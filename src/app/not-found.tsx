import { ButtonLink, Container, Section } from "@/components/ui";

export default function NotFound() {
  return (
    <Container>
      <Section title="Not found" hint="That page is not in the archive.">
      <ButtonLink href="/elections">Browse elections</ButtonLink>
      </Section>
    </Container>
  );
}
