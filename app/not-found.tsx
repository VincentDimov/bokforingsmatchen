import Link from "next/link";
import { getServerLanguage } from "@/lib/i18n-server";

export default async function NotFound() {
  const { t } = await getServerLanguage();
  return <section className="not-found"><div><p className="not-found-code">404</p><h1>{t("Sidan kunde inte hittas", "Page not found")}</h1><p>{t("Adressen verkar inte finnas i den lokala demon. Du kan börja om från startsidan eller söka bland byråprofilerna.", "That address does not appear to exist in the local demo. You can return to the home page or search the firm profiles.")}</p><div className="hero-actions"><Link href="/" className="button button-primary">{t("Till startsidan", "Go to home page")}</Link><Link href="/sok-byra" className="button button-outline">{t("Sök byrå", "Find a firm")}</Link></div></div></section>;
}
