/** Where the page has to stand for a card of the sideways row to be in the middle; engine/scenes.ts tells. */
let find: ((card: Element) => number) | undefined;
export const setStay = (fn?: (card: Element) => number) => {
  find = fn;
};
export function stayAt(target: Element) {
  const card = target.closest("[data-stay-row] > li");
  return card && find ? find(card) : undefined;
}
