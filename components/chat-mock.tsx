import { Icon } from "./icons";

type Msg = { from: "bot" | "client"; text: string; time: string };

const messages: Msg[] = [
  { from: "bot", time: "21:05", text: "Buongiorno, sono l'assistente AI di Concessionaria Esempio: ci ha chiamato poco fa. Per quale auto ci ha contattato? Per parlare con una persona scriva PERSONA, per non ricevere messaggi scriva STOP." },
  { from: "client", time: "21:06", text: "Per la Golf vista su Subito" },
  { from: "bot", time: "21:06", text: "Ha un'auto da dare in permuta?" },
  { from: "client", time: "21:07", text: "Sì, una Punto del 2014" },
  { from: "bot", time: "21:07", text: "Quando le farebbe comodo vederla? Abbiamo domani alle 17:30 o sabato alle 10:00." },
];

export function ChatMock() {
  return (
    <figure className="relative mx-auto w-full max-w-[21rem]">
      <div className="overflow-hidden rounded-[2rem] border-[6px] border-ink-soft bg-[#efeae2] shadow-lift ring-1 ring-white/10">
        <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-white/20 text-sm font-semibold">CE</span>
          <div>
            <p className="text-sm font-semibold leading-tight">Concessionaria Esempio</p>
            <p className="text-xs text-white/80">assistente AI</p>
          </div>
        </div>
        <div className="space-y-2.5 px-3 py-4 text-ink">
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg flex ${m.from === "client" ? "justify-end" : "justify-start"}`} style={{ animationDelay: `${0.5 + i * 0.7}s` }}>
              <p className={`max-w-[85%] rounded-xl px-3 py-2 text-[13px] leading-snug shadow-sm ${m.from === "client" ? "bg-[#d9fdd3]" : "bg-white"}`}>
                {m.text}
                <span className="ml-2 align-bottom text-[10px] text-muted">{m.time}</span>
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 border-t border-black/5 bg-white px-4 py-3 text-ink">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-miss/10 text-miss"><Icon name="phoneMissed" className="h-5 w-5" /></span>
          <div className="text-sm leading-tight">
            <p className="font-semibold">Chiamata persa · 21:04</p>
            <p className="font-medium text-ok">Risposta inviata · 21:05</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-paper/60">Esempio illustrativo. Nome, auto e orari sono inventati.</figcaption>
    </figure>
  );
}
