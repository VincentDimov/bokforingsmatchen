"use client";

import { useId, useState } from "react";

export type FAQEntry = { question: string; answer: string };

export function FAQAccordion({ items }: { items: FAQEntry[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const uid = useId();
  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const open = index === openIndex;
        const regionId = `${uid}-answer-${index}`;
        return (
          <div className="faq-item" key={item.question}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={regionId}
                onClick={() => setOpenIndex(open ? null : index)}
              >
                <span>{item.question}</span>
                <span className={open ? "faq-symbol open" : "faq-symbol"} aria-hidden="true">+</span>
              </button>
            </h3>
            <div id={regionId} className={open ? "faq-answer open" : "faq-answer"} hidden={!open}>
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
