import { useState } from "react";

/** Catch image failures both before and after hydration. */
export function useArtworkImage(source: string | undefined) {
  const [failedSource, setFailedSource] = useState<string>();
  return {
    failed: source !== undefined && failedSource === source,
    imageProps: {
      ref: (image: HTMLImageElement | null) => {
        if (image?.complete && image.naturalWidth === 0)
          setFailedSource(source);
      },
      onError: () => setFailedSource(source),
    },
  };
}
