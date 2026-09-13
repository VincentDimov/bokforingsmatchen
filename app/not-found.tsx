import Link from "next/link";

export default function NotFound() {
  return <section className="not-found"><div><p className="not-found-code">404</p><h1>Sidan kunde inte hittas</h1><p>Adressen verkar inte finnas i den lokala demon. Du kan börja om från startsidan eller söka bland byråprofilerna.</p><div className="hero-actions"><Link href="/" className="button button-primary">Till startsidan</Link><Link href="/sok-byra" className="button button-outline">Sök byrå</Link></div></div></section>;
}
