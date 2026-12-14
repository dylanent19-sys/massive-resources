"use client";

import {useState} from "react";

type Props = {
  src: string;
  fallbackSrc: string;
  alt: string;
};

export default function ResourceDetailImage({src, fallbackSrc, alt}: Props) {
  const [imageSrc, setImageSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  if (!imageSrc || failed) return null;

  return (
    <div className="detail-image-wrap">
      <img
        className="detail-image"
        src={imageSrc}
        alt={alt}
        onError={() => {
          if (fallbackSrc && imageSrc !== fallbackSrc) {
            setImageSrc(fallbackSrc);
          } else {
            setFailed(true);
          }
        }}
      />
    </div>
  );
}
