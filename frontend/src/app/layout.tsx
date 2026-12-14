import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Risk & compliance workspace · Setup",
  description: "Local service health and setup validation.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
