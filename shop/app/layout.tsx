import type { Metadata } from "next";
import type {ReactNode} from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mastercare Agro Shop | Farm inputs delivered across Kenya",
  description: "Shop trusted agrochemicals, certified seeds, fertilizers and farming equipment. Pay securely with M-Pesa and get delivery across Kenya.",
  applicationName: "Mastercare Agro Shop",
  manifest: "/manifest.webmanifest",
  themeColor: "#174b35"
};

export default function RootLayout({children}:{children:ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
