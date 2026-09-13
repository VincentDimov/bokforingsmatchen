import type { Metadata } from "next";
import { KnowledgeBank } from "@/components/KnowledgeBank";
import { latestArticlePreviews } from "@/data/articles";
import { catalogTopicCount } from "@/data/knowledge-topic-catalog";

export const metadata: Metadata = {
  title: "Kunskapsbanken",
  description:
    "Originalskrivna guider om bokföring, moms, lön, ekonomirutiner och att välja redovisningsbyrå.",
};

export default function KnowledgeBankPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Kunskapsbanken</p>
          <h1>Gör ekonomin lite lättare att förstå</h1>
          <p>
            Guider och checklistor för småföretagare. Här finns {catalogTopicCount} kartlagda
            ämnesguider utöver våra redaktionella artiklar.
          </p>
          <p className="knowledge-source-note">
            Ämneskatalogen är byggd från publika ämnesidentifierare. Allt innehåll, alla
            sammanfattningar och illustrationer i den här demon är lokalt och originalskrivet.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <KnowledgeBank articles={latestArticlePreviews} />
        </div>
      </section>
    </>
  );
}
