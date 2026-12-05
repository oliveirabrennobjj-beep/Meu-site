import { Megaphone, Palette, TrendingUp } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand-icons";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { linkWhatsApp, mensagens } from "@/data/site";

const etapas = [
  {
    icon: Palette,
    titulo: "Vitrine pronta",
    texto: "Perfil do Instagram, página do Google e artes organizados antes de começar a anunciar.",
  },
  {
    icon: Megaphone,
    titulo: "Anúncio no ar",
    texto: "Anúncios no Instagram, no Facebook e no Google para as pessoas da sua região, com o botão que abre o seu WhatsApp.",
  },
  {
    icon: TrendingUp,
    titulo: "Relatório simples",
    texto: "Você vê quantas pessoas chamaram, quanto custou cada conversa e o que vale manter.",
  },
];

export function Marketing() {
  return (
    <section id="marketing" aria-labelledby="marketing-titulo" className="theme-mist py-24 md:py-32">
      <div className="container-page">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Marketing e tráfego pago</p>
          <h2 id="marketing-titulo" className="display mt-4 text-[42px] md:text-[64px]">
            Mais gente chamando no seu <span className="italic text-primary">WhatsApp.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-soft md:text-[19px]">
            Cuidamos da divulgação do seu negócio: criamos os anúncios e as artes, colocamos no ar e acompanhamos o que dá
            resultado.
          </p>
        </Reveal>

        <ol className="mx-auto mt-14 grid max-w-5xl gap-4 md:grid-cols-3">
          {etapas.map(({ icon: Icon, titulo, texto }, i) => (
            <Reveal as="li" key={titulo} delay={i * 0.08} className="rounded-[24px] bg-card p-7 text-card-fg md:p-8">
              <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="display mt-6 text-[28px]">{titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#55555e]">{texto}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={0.1} className="mx-auto mt-8 max-w-3xl text-center">
          <p className="text-[15px] leading-relaxed text-soft">
            A verba dos anúncios é paga direto ao Instagram, ao Facebook ou ao Google, no valor que você escolher. O nosso
            trabalho é combinado à parte, pelo WhatsApp. Não prometemos número de clientes: o relatório mostra o que funcionou.
          </p>
          <Button asChild size="lg" className="mt-8">
            <a href={linkWhatsApp(mensagens.marketing)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Falar sobre divulgação
            </a>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
