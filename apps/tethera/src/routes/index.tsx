import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { Invitation, Keeper, Latest, Pictures, Questions } from "@/components/home/end";
import { Figures, Rooms, Seasons } from "@/components/home/rooms";
import { Stay, Year } from "@/components/home/stay";
import { About, Hero, Prologue } from "@/components/home/top";
import { Where } from "@/components/home/where";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <Page name="home">
      <Hero />
      <Prologue />
      <About />
      <Where />
      <Stay />
      <Year />
      <Rooms />
      <Figures />
      <Seasons />
      <Keeper />
      <Pictures />
      <Latest />
      <Invitation />
      <Questions />
    </Page>
  );
}
