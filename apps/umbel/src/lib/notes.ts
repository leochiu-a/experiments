export type Note = {
  slug: string;
  title: string;
  date: string;
  picture: "note-reading" | "note-bridge";
  alt: string;
  lead: string;
  body: { heading?: string; text: string }[];
  pieces: string[];
};

export const NOTES: Note[] = [
  {
    slug: "what-does-a-sign-owe-a-snail",
    title: "What does a sign owe a snail? Notes on reading at walking pace",
    date: "June 3, 2026",
    picture: "note-reading",
    alt: "A small slanted sign with a map on a pebble shore, blue water behind it",
    lead: "Our signs are read by someone who arrives slowly, stays for an hour and leaves a trail across the text. That changes how you set a map.",
    body: [
      {
        heading: "Start with the eyes",
        text: "They are on stalks, they look in two directions, and they come over the lower edge first. So the lower edge says where you are. Everything you might want next is higher up, in the order you would reach it.",
      },
      {
        heading: "Distances somebody can use",
        text: "Two metres means nothing to a visitor who has never crossed two metres in one go. We give the pond in leaps, the compost in hours and the gate as tomorrow. Nobody has complained that this is imprecise.",
      },
      {
        heading: "Leave room to stand",
        text: "The first lectern had a gravel plinth and was always empty. We took the gravel away, let the moss in, and there has been a queue since. It was three weeks before we understood that the queue was one snail.",
      },
    ],
    pieces: ["pond-lectern", "map-board", "finger-post", "leap-marker"],
  },
  {
    slug: "a-bridge-in-the-fern-bed",
    title: "A bridge in the fern bed",
    date: "April 18, 2026",
    picture: "note-bridge",
    alt: "A small arched bridge with red sides on pebbles, beside two mushrooms",
    lead: "The gully behind the fern bed fills twice a year. For the other fifty weeks it is only a long way round.",
    body: [
      {
        heading: "Where the path already was",
        text: "We put flour down for three evenings and looked at it in the mornings. The line went straight to the edge, stopped, and came back forty times. The bridge stands where it stopped.",
      },
      {
        heading: "An arch, not a plank",
        text: "A plank would have done. But ferns drop their fronds in autumn, a plank gathers them and an arch does not. The rise is 340 mm over the length, which feels like a hill if you carry something.",
      },
      {
        heading: "Since then",
        text: "Two mushrooms have come up at the far end. We had nothing to do with it, though we have been congratulated.",
      },
    ],
    pieces: ["root-bridge", "woodlouse-stile", "reed-screen", "beetle-hotel"],
  },
];
