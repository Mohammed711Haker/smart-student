import "server-only";

import QRCode from "qrcode";

/**
 * Generates a QR code as a base64 PNG data URL, embeddable directly
 * via <img src={dataUrl} />. Runs entirely server-side (Server
 * Component), so no client-side QR library/bundle is needed.
 */
export async function generateQrCodeDataUrl(content: string): Promise<string> {
  return QRCode.toDataURL(content, {
    margin: 1,
    width: 240,
    color: {
      dark: "#1a4731",
      light: "#ffffff",
    },
  });
}

export function buildCardVerificationUrl(studentId: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${baseUrl}/api/verify-card?id=${studentId}`;
}
