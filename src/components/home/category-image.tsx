"use client";

import Image from "next/image";
import { useState } from "react";

// Shows public/categories/<slug>.jpg when present, otherwise the illustration.
export function CategoryImage({ name }: { name: string }) {
  const slug = name.toLowerCase().replace(/[^a-z]+/g, "-");
  const [hasPhoto, setHasPhoto] = useState(true);

  return (
    <Image
      src={`/categories/${slug}.${hasPhoto ? "jpg" : "svg"}`}
      alt=""
      width={800}
      height={600}
      unoptimized
      onError={() => setHasPhoto(false)}
      className="h-full w-full object-cover"
    />
  );
}
