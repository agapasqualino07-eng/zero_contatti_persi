import { Section, SectionHeading } from "./section";
import type { FaqItem } from "@/lib/faq-data";

export function Faq({ faqs }: { faqs: FaqItem[] }) {
  return (
    <Section id="domande">
      <SectionHeading eyebrow="Domande" title="Le domande che ci fanno in sede." />
      <div className="mt-12 max-w-3xl divide-y divide-line rounded-3xl border border-line bg-card shadow-card">
        {faqs.map((f) => (
          <details key={f.q} className="group px-6">
            <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-4 font-semibold transition-colors hover:text-ok">
              {f.q}
              <span aria-hidden="true" className="faq-plus shrink-0 text-2xl leading-none text-muted transition-transform duration-200">+</span>
            </summary>
            <p className="pb-6 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
