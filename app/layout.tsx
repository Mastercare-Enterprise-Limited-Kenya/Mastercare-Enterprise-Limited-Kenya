import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mastercare Enterprises Kenya | Agrochemicals, Fertilizers & Farm Inputs",
  description: "Shop crop protection, fertilizers, foliar feeds, certified seeds and farm equipment from Mastercare Enterprises Limited Kenya. Enquire for availability and countrywide delivery.",
  metadataBase: new URL("https://mastercareenterpriselimitedkenya.com"),
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
  openGraph: {
    title: "Mastercare Enterprises Limited Kenya",
    description: "Your Kenyan farm input marketplace for crop protection, plant nutrition, seeds and equipment.",
    type: "website",
    url: "https://mastercareenterpriselimitedkenya.com"
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-KE">
      <body>{children}</body>
    </html>
  );
}
