import type { Metadata } from "next";
import CanvasShell from "./_components/CanvasShell";

export const metadata: Metadata = {
  title: "TripCanvas — Plan Your Trip",
  description: "A collaborative travel planning canvas with draggable widgets",
};

export default function CanvasPage() {
  return <CanvasShell />;
}
