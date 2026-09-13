import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchDirectory } from "@/components/SearchDirectory";

export const metadata: Metadata = {
  title: "Sök redovisningsbyrå",
  description: "Filtrera lokala demoprofiler på ort, tjänst, språk, certifiering och prisupplägg.",
};

export default function SearchAgencyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Sök och jämför</p>
          <h1>Hitta en redovisningsbyrå som passar dig</h1>
          <p>Filtrera bland fiktiva demo-profiler på ort, tjänster, språk och hur byrån arbetar.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <Suspense fallback={<div className="empty-state">Laddar sökningen…</div>}><SearchDirectory /></Suspense>
        </div>
      </section>
    </>
  );
}
