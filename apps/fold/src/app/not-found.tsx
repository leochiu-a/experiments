import type { Metadata } from "next";
import { SpikedPage } from "@/components/pages/spiked";
import { PrinterMarks } from "@/components/shell/printer-marks";
import { ShellEffects } from "@/components/shell/shell-effects";
import { SlugAndProofer } from "@/components/shell/slug-and-proofer";

// Any path that is not in this edition, as on the original: that includes /the-last-copy/, where
// the colophon's "Throw it away" sends the last copy, so it is answered with a 404 like the rest.
export const metadata: Metadata = { title: "This page was spiked. The Fold" };

export default function NotFound() {
  return (
    <>
      <PrinterMarks />
      <main data-taxi="" id="stories">
        <SpikedPage />
      </main>
      <SlugAndProofer at={null} />
      <ShellEffects at={null} />
    </>
  );
}
