import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: "Bokföringsmatchen – hitta rätt redovisningsbyrå",
    template: "%s | Bokföringsmatchen",
  },
  description:
    "En lokal demowebb för att jämföra redovisningsbyråer, priser och redovisningstjänster.",
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: "Bokföringsmatchen",
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sv">
      <body>
        <div className="site-shell">
          <a className="skip-link" href="#main-content">Gå direkt till innehållet</a>
          <Header />
          <main id="main-content" className="site-main">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
