import { rollPage, type RollPath } from "@/lib/pages";

/** The head of a page on the roll: its title and description. */
export const rollHead = (path: RollPath) => () => {
  const page = rollPage(path);
  return { meta: [{ title: page.title }, { name: "description", content: page.description }] };
};
