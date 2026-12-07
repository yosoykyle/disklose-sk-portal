import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#121215",
          borderRadius: 36,
        }}
      >
        <svg
          width="136"
          height="136"
          viewBox="0 0 168 168"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M84,6.72C95.76,6.72,102.48,18.48,114.24,16.8C126,15.12,136.08,26.88,139.44,38.64C142.8,50.4,156.24,57.12,157.92,68.88C159.6,80.64,151.2,90.72,152.88,102.48C154.56,114.24,144.48,126,134.4,131.04C124.32,136.08,119.28,149.52,107.52,152.88C95.76,156.24,87.36,147.84,75.6,151.2C63.84,154.56,52.08,147.84,43.68,137.76C35.28,127.68,21.84,124.32,16.8,112.56C11.76,100.8,18.48,89.04,13.44,77.28C8.4,65.52,15.12,52.08,25.2,45.36C35.28,38.64,38.64,23.52,50.4,18.48C62.16,13.44,72.24,6.72,84,6.72Z"
            fill="#FF4D94"
          />
          <rect x="48.72" y="90.72" width="16.8" height="36.96" rx="5" fill="#FFFFFF" />
          <rect x="75.6" y="67.2" width="16.8" height="60.48" rx="5" fill="#FFFFFF" />
          <rect x="102.48" y="43.68" width="16.8" height="84" rx="5" fill="#121215" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
