import type { Metadata } from "next";
import { SpikedPage } from "@/components/pages/spiked";
import { PrinterMarks } from "@/components/shell/printer-marks";
import { SlugAndProofer } from "@/components/shell/slug-and-proofer";

// Any path that is not in this edition, and the last copy thrown away at the end of the roll.
export const metadata: Metadata = { title: "This page was spiked. The Fold" };

export default function NotFound() {
  return (
    <>
      <PrinterMarks />
      <main data-taxi="" id="stories">
        <SpikedPage />
      </main>
      {/* The slug bar knows only the pages on the roll; until it knows this one, it reads from the front. */}
      <SlugAndProofer at="/" />
    </>
  );
}
