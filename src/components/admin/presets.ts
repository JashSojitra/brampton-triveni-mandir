import { settings } from "@/content/site";

// Ready-made buttons, so nobody has to type a link by hand.
export const BUTTONS = [
  { id: "none", label: "", href: "", name: "No button" },
  { id: "call", label: `Call ${settings.phone}`, href: settings.phoneHref, name: "Call the office" },
  { id: "email", label: "Register by email", href: `mailto:${settings.email}?subject=Registration`, name: "Email the office" },
  { id: "whatsapp", label: "Get updates on WhatsApp", href: settings.social.whatsapp, name: "WhatsApp channel" },
  { id: "youtube", label: "Watch on YouTube", href: settings.social.youtube, name: "YouTube" },
  { id: "custom", label: "", href: "", name: "Something else" },
];

export function presetFor(label: string, href: string) {
  if (!label && !href) return "none";
  return BUTTONS.find((b) => b.id !== "custom" && b.id !== "none" && b.href === href)?.id ?? "custom";
}

export const TAGS = ["Featured", "Festival", "Puja", "Katha", "Music", "Dance", "Language", "Children", "Wellness", "STEAM", "Notice", "Registration open", "Rescheduled"];
