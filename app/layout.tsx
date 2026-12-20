import type { Metadata, Viewport } from "next";
import RegisterServiceWorker from "@/components/register-service-worker";
import "./globals.css";

export const metadata: Metadata = {
  title: "CreativeOS · Personal Studio",
  description: "Personal creative management workspace.",
  applicationName: "CreativeOS",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "CreativeOS" },
};

export const viewport: Viewport = { themeColor: "#24233c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}<RegisterServiceWorker /></body></html>;
}
