import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { About, Additions, Care, Closing, Collections, Opening, Overview, Steps } from "@/components/home";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <Page name="home">
      <Opening />
      <Collections />
      <About />
      <Additions />
      <Overview />
      <Care />
      <Steps />
      <Closing />
    </Page>
  );
}
