import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const baseUrl = new URL(`${protocol}://${host}`);
  const description = "A safe, randomized campus quest prototype for YYGS students.";

  return {
    metadataBase: baseUrl,
    title: "SideQuest — YYGS Micro-Adventures",
    description,
    openGraph: {
      title: "SideQuest — YYGS Micro-Adventures",
      description,
      type: "website",
      images: [{ url: new URL("/og.png", baseUrl).toString(), width: 1536, height: 1024, alt: "SideQuest pixel-art campus quest map" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "SideQuest — YYGS Micro-Adventures",
      description,
      images: [new URL("/og.png", baseUrl).toString()],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
