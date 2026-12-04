import { CalendarCheck, Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand-icons";
import { PhoneFrame } from "@/components/phone-frame";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { linkWhatsApp, mensagens } from "@/data/site";

const passos = [
  "O cliente escolhe o serviço e o profissional pelo celular",
  "Vê só os dias e horários livres e marca em poucos toques",
  "O horário aparece na sua agenda, com o resumo do mês",
];

export function Horario() {
  return (
    <section id="horario" aria-labelledby="horario-titulo" className="theme-dark py-24 md:py-32">
      <div className="container-page">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Sistema de horário marcado</p>
          <h2 id="horario-titulo" className="display mt-4 text-[42px] md:text-[64px]">
            O cliente marca. Você <span className="italic text-accent">atende.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-soft md:text-[19px]">
            O cliente escolhe o serviço e o horário pelo celular, e já fica marcado na sua agenda. Você não precisa parar o
            atendimento para responder mensagem.
          </p>
        </Reveal>

        <div className="mt-14 grid items-center gap-8 md:mt-16 lg:grid-cols-[260px_1fr] lg:gap-12">
          <Reveal className="mx-auto w-[220px] lg:w-full">
            <PhoneFrame
              src="trabalhos/horario-marcado-celular.webp"
              alt="Tela de agendamento de uma barbearia no celular: escolha do serviço, com preço e duração"
            />
          </Reveal>
          <Reveal delay={0.08}>
            <figure className="hidden overflow-hidden rounded-[var(--radius-tile)] ring-1 ring-line md:block">
              <img
                src="trabalhos/horario-marcado-painel.webp"
                alt="Painel de agendamento no computador: serviço, barbeiro, data, horário livre e resumo do agendamento"
                width={1400}
                height={1098}
                loading="lazy"
                className="w-full"
              />
            </figure>
            <p className="mt-3 text-center text-[13px] text-soft">Exemplo de sistema para uma barbearia. Nomes, preços e avaliações são de exemplo.</p>
          </Reveal>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-4 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
          <Reveal className="rounded-[24px] border border-line p-7 md:p-8">
            <h3 className="display flex items-center gap-3 text-[28px] leading-tight">
              <CalendarCheck aria-hidden="true" className="size-7 shrink-0 text-accent" />
              Como funciona
            </h3>
            <ul className="mt-5 grid gap-3">
              {passos.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[16px]">
                  <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[14px] text-soft">Para barbearias, salões, clínicas e estúdios de pilates.</p>
          </Reveal>
          <Reveal delay={0.08} className="flex md:justify-end">
            <Button asChild variant="contrast" size="lg" className="w-full md:w-auto">
              <a href={linkWhatsApp(mensagens.agenda)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="text-whatsapp" />
                Quero um sistema de horário
              </a>
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
