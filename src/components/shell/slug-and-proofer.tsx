import { FocusMark } from "@/components/shell/focus-mark";
import { Proofer } from "@/components/shell/proofer";
import { SlugBar } from "@/components/shell/slug-bar";
import type { RollPath } from "@/lib/pages";

// The chrome over the paper: the slug bar (with the contents), the review panel and the focus mark.
export function SlugAndProofer({ at }: { at: RollPath | null }) {
  return (
    <>
      <SlugBar at={at} />
      <Proofer />
      <FocusMark />
    </>
  );
}
