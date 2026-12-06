const placeholderSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="10"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".22"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".14"/></linearGradient></defs><rect width="16" height="10" fill="url(#g)"/></svg>';

/** Soft gradient shown (blurred) by next/image while a remote image loads. */
export const BLUR_DATA_URL = `data:image/svg+xml;base64,${btoa(placeholderSvg)}`;
