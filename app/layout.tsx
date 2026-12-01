import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mastercare Enterprises Limited Kenya | Agrochemicals",
  description:
    "Explore agrochemical product categories for crop protection and plant nutrition from Mastercare Enterprises Limited Kenya.",
  metadataBase: new URL("https://mastercareenterpriselimitedkenya.com"),
  openGraph: {
    title: "Mastercare Enterprises Limited Kenya",
    description: "Agrochemical products for Kenyan agriculture.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
