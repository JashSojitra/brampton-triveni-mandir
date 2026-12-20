"use client";

import Image, { type ImageProps } from "next/image";
import { useImg } from "@/components/SiteImages";

/** next/image that picks up any replacement uploaded on the dashboard's Images page. */
export default function SiteImage(props: ImageProps) {
  const img = useImg();
  const src = typeof props.src === "string" ? img(props.src) : props.src;
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} src={src} />;
}
