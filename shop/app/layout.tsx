import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SHOP_PUBLIC_ORIGIN || process.env.PUBLIC_SITE_ORIGIN || "https://mastercareenterpriselimitedkenya.com"),
  title: "Mastercare Agro Shop | Agrochemicals & Farm Inputs in Kenya",
  description: "Explore agrochemicals, crop protection, seeds, fertilizers and farm equipment from Mastercare Agro Shop. Request current prices, product guidance and delivery across Kenya.",
  applicationName: "Mastercare Agro Shop",
  themeColor: "#164b36"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
