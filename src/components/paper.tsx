import { ColophonPage } from "@/components/pages/colophon";
import { CutAndPastePage } from "@/components/pages/cut-and-paste";
import { FrontPage } from "@/components/pages/front";
import { LeadingPage } from "@/components/pages/leading";
import { MarkupPage } from "@/components/pages/markup";
import { PuzzlesPage } from "@/components/pages/puzzles";
import { WebPage } from "@/components/pages/web";
import { OpenAt } from "@/components/shell/open-at";
import { Press } from "@/components/press/press";
import { PrinterMarks } from "@/components/shell/printer-marks";
import { ShellEffects } from "@/components/shell/shell-effects";
import { SlugAndProofer } from "@/components/shell/slug-and-proofer";
import { Legs } from "@/components/web/legs";
import type { RollPath } from "@/lib/pages";

// The whole paper, every page on one roll. Each route renders the same roll; `at` is the page the
// reader asked for, which the roll opens at.
export function Paper({ at }: { at: RollPath }) {
  return (
    <>
      <PrinterMarks />
      <main data-taxi="" id="stories" data-at={at}>
        <FrontPage />
        <WebPage />
        <MarkupPage />
        <LeadingPage />
        <CutAndPastePage />
        <PuzzlesPage />
        <ColophonPage />
      </main>
      <OpenAt />
      <SlugAndProofer at={at} />
      <ShellEffects at={at} />
      <Legs />
      <Press />
    </>
  );
}
