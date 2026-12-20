"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { btnSmall, hint, label } from "./ui";

const MAX_SIDE = 1800;

// Shrinks the flyer in the browser (long side 1800px, WebP), so uploads are quick even on phone data.
async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
  if (!blob || blob.type !== "image/webp") {
    const jpg = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    if (!jpg) throw new Error("Couldn't read that image.");
    return { blob: jpg, w, h };
  }
  return { blob, w, h };
}

export default function ImageField({
  initial,
  name = "image",
  title = "Flyer",
  onChange,
}: {
  onChange?: (url: string) => void;
  initial?: { url: string; w: number; h: number };
  name?: string;
  title?: string;
}) {
  const [img, setImg] = useState(initial?.url ? initial : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file?: File | null) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) return setError("Use a JPG, PNG or WebP image.");
    setBusy(true);
    setError("");
    try {
      const { blob, w, h } = await shrink(file);
      const fd = new FormData();
      fd.append("file", new File([blob], file.name.replace(/\.\w+$/, "") + (blob.type === "image/webp" ? ".webp" : ".jpg"), { type: blob.type }));
      fd.append("w", String(w));
      fd.append("h", String(h));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Upload failed.");
      setImg(json);
      onChange?.(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <span className={label}>{title}</span>
      <p className={hint}>Any shape works: tall, square or wide. Big photos are shrunk automatically.</p>
      <input type="hidden" name={name} value={img?.url ?? ""} />
      <input type="hidden" name="w" value={img?.w ?? ""} />
      <input type="hidden" name="h" value={img?.h ?? ""} />
      <div
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files[0]);
        }}
        className={`mt-2 flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition-colors sm:flex-row ${over ? "border-ganga bg-ganga/5" : "border-ink/15 bg-ivory"}`}
      >
        {img ? (
          <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-xl bg-night sm:w-40">
            <Image src={img.url} alt="Current flyer" fill sizes="160px" className="object-contain" />
          </div>
        ) : (
          <div className="grid h-48 w-full shrink-0 place-items-center rounded-xl bg-white text-ink/40 ring-1 ring-ink/10 sm:w-40">
            <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="9" cy="9" r="2" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}
        <div className="text-center sm:text-left">
          <p className="font-semibold">{busy ? "Uploading…" : img ? "Replace the image" : "Drop the flyer here"}</p>
          <p className="mt-1 text-sm text-ink/60">or</p>
          <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className={`${btnSmall} mt-2 bg-white`}>
            Choose a file
          </button>
          {img && <p className="mt-2 text-sm text-ink/50">{img.w} × {img.h}px</p>}
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => upload(e.target.files?.[0])} aria-label={`${title} image`} />
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-terra-deep">{error}</p>}
    </div>
  );
}
