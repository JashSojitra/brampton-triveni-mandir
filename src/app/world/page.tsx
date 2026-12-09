import type { Metadata } from "next";
import WorldClient from "./WorldClient";

export const metadata: Metadata = {
  title: "The Sangam world",
  description: "Explore a 3D Triveni sangam beside the mandir and find your way to every part of Brampton Triveni Mandir.",
};

export default function WorldPage() {
  return <WorldClient />;
}
