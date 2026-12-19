"use client";

import {useState} from "react";

type Props = {
  src: string;
  fallbackSrc: string;
  alt: string;
  fallbackText?: string;
};

export default function ResourceDetailImage({src, fallbackSrc, alt, fallbackText="R"}: Props) {
  const [imageSrc, setImageSrc] = useState(src);
  const [showFallback, setShowFallback] = useState(false);

  if (showFallback) {
    return <div className="detail-image-fallback" role="img" aria-label={alt}>{fallbackText}</div>;
  }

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
            setShowFallback(true);
          }
        }}
      />
    </div>
  );
}
