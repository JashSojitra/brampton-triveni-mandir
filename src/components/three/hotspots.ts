export type Hotspot = { id: string; label: string; hint: string; href: string; pos: [number, number, number] };

export const hotspots: Hotspot[] = [
  { id: "visit", label: "Visit", hint: "Hours, aarti times and directions", href: "/visit", pos: [-3.5, 2.0, -3.4] },
  { id: "events", label: "Events", hint: "Sundarkand, bhajans and festivals", href: "/events", pos: [-4.0, 5.9, -4.8] },
  { id: "services", label: "Halls and services", hint: "Weddings, pujas, jyotish", href: "/services", pos: [-6.9, 2.9, -3.1] },
  { id: "learn", label: "Learn", hint: "Triveni Vidya classes", href: "/learn", pos: [-6.3, 2.4, 0.4] },
  { id: "give", label: "Get involved", hint: "Donate, sponsor, volunteer", href: "/get-involved", pos: [-2.0, 0.5, -1.4] },
  { id: "story", label: "Our story", hint: "Where the three rivers meet", href: "/our-story", pos: [2.4, 1.4, 1.6] },
];
