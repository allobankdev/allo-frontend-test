import { useState } from "react";

function RocketImage({ src, alt, className }) {
  const [failedSrc, setFailedSrc] = useState(null);

  const imageError = !src || failedSrc === src;

  if (imageError) {
    return (
      <div
        className={`image-placeholder ${className || ""}`}
        role="img"
        aria-label={alt || "Rocket image unavailable"}
      >
        No Image Available
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "Rocket"}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}

export default RocketImage;