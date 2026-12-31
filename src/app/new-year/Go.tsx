"use client";

import { useEffect } from "react";

/** Sends visitors on to the celebration screen. */
export default function Go() {
  useEffect(() => {
    location.replace("/?wish");
  }, []);
  return null;
}
