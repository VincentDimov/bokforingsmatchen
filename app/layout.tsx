import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerLanguage();
  return {
    metadataBase: new URL("http://localhost:3000"),
    title: {
      default: t(
        "Bokföringsmatchen – hitta rätt redovisningsbyrå",
        "Bokföringsmatchen – find the right accounting firm",
      ),
      template: "%s | Bokföringsmatchen",
    },
    description: t(
      "En lokal demowebb för att jämföra redovisningsbyråer, priser och redovisningstjänster.",
      "A local demo website for comparing accounting firms, prices and accounting services.",
    ),
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_GB" : "sv_SE",
      siteName: "Bokföringsmatchen",
    },
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale, t } = await getServerLanguage();
  return (
    <html lang={locale}>
      <body>
        <LanguageProvider initialLocale={locale}>
          <div className="site-shell">
            <a className="skip-link" href="#main-content">
              {t("Gå direkt till innehållet", "Skip to content")}
            </a>
            <Header />
            <main id="main-content" className="site-main">{children}</main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
