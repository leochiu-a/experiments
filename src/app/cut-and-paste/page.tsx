import type { Metadata } from "next";
import { Paper } from "@/components/paper";
import { rollPage } from "@/lib/pages";

const page = rollPage("/cut-and-paste/");

export const metadata: Metadata = { title: page.title, description: page.description };

export default function Page() {
  return <Paper at={page.path} />;
}
