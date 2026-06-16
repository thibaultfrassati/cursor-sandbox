import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Secure Baseline",
  description: "Secure-by-design Next.js + Auth.js v5 starter (OWASP Top 10:2021).",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          margin: 0,
          padding: "2rem",
          lineHeight: 1.6,
        }}
      >
        {children}
      </body>
    </html>
  );
}
