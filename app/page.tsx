import type { Metadata } from "next";
import { Presentation } from "./_presentation/presentation";

export const metadata: Metadata = {
  title: "UCRE · AI Labeling · Tea Time",
  description: "How we'd label AI content in social feeds: findings and next steps.",
};

export default function Home() {
  return <Presentation />;
}
