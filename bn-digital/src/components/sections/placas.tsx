import { ChevronRight, MessageCircle, QrCode, Star, UtensilsCrossed, Wifi, type LucideIcon } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand-icons";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { linkWhatsApp, mensagens } from "@/data/site";

const placas: { icon: LucideIcon; pergunta: string; texto: string; nome: string; titulo: string }[] = [
  { icon: Star, nome: "Avaliação", titulo: "Placa de avaliação", pergunta: "Como o cliente avalia?", texto: "Abre a página para avaliar o seu negócio no Google." },
  { icon: Wifi, nome: "Wi-Fi", titulo: "Placa de Wi-Fi", pergunta: "Qual é a senha do Wi-Fi?", texto: "O cliente conecta sozinho, sem pedir a senha ao atendente." },
  { icon: QrCode, nome: "Pagamento", titulo: "Placa de pagamento", pergunta: "Qual é o Pix?", texto: "Abre o Pix do seu negócio, sem ninguém ter que ditar a chave." },
  { icon: UtensilsCrossed, nome: "Cardápio", titulo: "Placa de cardápio", pergunta: "Tem cardápio?", texto: "Abre o seu cardápio digital no celular do cliente." },
  { icon: MessageCircle, nome: "Atendimento", titulo: "Placa de atendimento", pergunta: "Como falo com vocês?", texto: "Abre a conversa no WhatsApp do seu negócio." },
];

const personalizacao = ["A sua logo e as suas cores", "O tamanho e o formato que ficam melhor no seu balcão", "O texto que você quiser na placa"];

export function Placas() {
  return (
    <section id="placas" aria-labelledby="placas-titulo" className="theme-light py-24 md:py-32">
      <div className="container-page">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Placas personalizadas</p>
          <h2 id="placas-titulo" className="display mt-4 text-[42px] md:text-[64px]">
            Uma placa para cada pergunta <span className="italic text-primary">do cliente.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-soft md:text-[19px]">
            O cliente encosta o celular na placa, ou lê o QR code que vai junto, e a resposta abre na hora. Funciona com a
            avaliação, o Wi-Fi, o Pix, o cardápio e o WhatsApp.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {placas.map(({ icon: Icon, nome, titulo, pergunta, texto }, i) => (
            <Reveal as="li" key={nome} delay={i * 0.06} className="flex flex-col rounded-[24px] bg-mist p-7 md:p-8">
              <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <p className="mt-6 text-[14px] font-medium text-soft">{pergunta}</p>
              <h3 className="display mt-1 text-[30px]">{titulo}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-soft">{texto}</p>
              {nome === "Avaliação" && (
                <a href="#nfc" className="mt-5 inline-flex items-center gap-1 rounded-md text-[15px] text-primary hover:underline">
                  Ver como funciona <ChevronRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </Reveal>
          ))}

          <Reveal as="li" delay={0.3} className="theme-dark flex flex-col justify-between rounded-[24px] !bg-primary p-7 text-white md:p-8">
            <div>
              <p className="text-[14px] font-medium text-white/75">Todas são personalizadas</p>
              <h3 className="display mt-1 text-[30px] text-white">Do jeito do seu negócio.</h3>
              <ul className="mt-5 grid gap-2.5 text-[16px] leading-snug text-white/90">
                {personalizacao.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-white" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <Button asChild variant="contrast" size="lg" className="mt-8 w-full">
              <a href={linkWhatsApp(mensagens.placas)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="text-whatsapp" />
                Quero a minha placa
              </a>
            </Button>
          </Reveal>
        </ul>

        <p className="mt-8 text-center text-[14px] text-soft">
          A placa funciona nos celulares com NFC, iPhone e Android. O QR code serve para qualquer celular.
        </p>
      </div>
    </section>
  );
}
