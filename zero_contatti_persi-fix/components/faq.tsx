import type { FaqItem } from "@/lib/faq-data";

export function Faq({ faqs }: { faqs: FaqItem[] }) {
  return (
    <section id="domande" className="mx-auto max-w-3xl px-5 py-16 lg:py-24">
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Le domande che ci fanno in sede</h2>
      <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-card">
        {faqs.map((f) => (
          <details key={f.q} className="group px-5">
            <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-4 font-semibold">
              {f.q}
              <span aria-hidden="true" className="faq-plus shrink-0 text-2xl leading-none text-muted transition-transform">+</span>
            </summary>
            <p className="pb-5 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
