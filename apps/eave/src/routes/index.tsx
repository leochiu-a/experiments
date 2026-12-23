import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { Farewell } from "@/components/farewell";
import { Amenities } from "@/components/amenities";
import { Aerial, Track } from "@/components/home/coast";
import { Facts, Inside, Kinds, Overhang, Sizes } from "@/components/home/rooms";
import { Hero, Reasons, WirePicture } from "@/components/home/top";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <Page name="home">
      <Hero />
      <Reasons />
      <WirePicture />
      <Track />
      <Aerial />
      <Kinds />
      <Sizes />
      <Amenities />
      <Inside />
      <Overhang />
      <Facts />
      <Farewell
        name="terrace"
        alt="A terrace set for breakfast under a pergola of bougainvillea, the sea behind it"
      />
    </Page>
  );
}
