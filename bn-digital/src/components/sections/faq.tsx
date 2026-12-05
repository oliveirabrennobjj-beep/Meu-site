import { Reveal } from "@/components/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const perguntas = [
  {
    p: "Quanto custa um site, uma placa ou o marketing?",
    r: "Os preços são passados pelo WhatsApp, porque dependem do que o seu negócio precisa: quantidade de páginas, cardápio, carrinho de pedidos, tipo e quantidade de placas, ou o tamanho da divulgação. Chame e mandamos um orçamento sem compromisso.",
  },
  {
    p: "Quais placas vocês fazem?",
    r: "Placas de avaliação no Google, de Wi-Fi, de pagamento por Pix, de cardápio e de atendimento pelo WhatsApp. Todas são personalizadas com a sua logo, as suas cores e o formato que ficar melhor no seu balcão.",
  },
  {
    p: "A placa funciona em qualquer celular?",
    r: "Funciona nos celulares com NFC, iPhone e Android: é só aproximar o celular da placa e a página abre, sem instalar nada. O QR code que vai junto serve para qualquer celular.",
  },
  {
    p: "Para onde vão os pedidos do cardápio digital?",
    r: "O cliente monta o pedido no site e envia pronto para o WhatsApp do seu negócio, com os itens e o valor. Você só confirma e prepara.",
  },
  {
    p: "Como funciona o horário marcado?",
    r: "O cliente escolhe o serviço, o profissional, o dia e a hora pelo celular, e o horário aparece na sua agenda. Serve para barbearias, salões, clínicas e estúdios de pilates.",
  },
  {
    p: "Como funciona o marketing e o tráfego pago?",
    r: "Criamos os anúncios e as artes, colocamos no ar no Instagram, no Facebook e no Google, e mandamos um relatório simples com quantas pessoas chamaram e quanto custou cada conversa. Não prometemos número de clientes: o relatório mostra o que funcionou.",
  },
  {
    p: "Quanto vou gastar em anúncio?",
    r: "A verba dos anúncios é paga direto ao Instagram, ao Facebook ou ao Google, no valor que você escolher. O nosso trabalho é combinado à parte, pelo WhatsApp.",
  },
  {
    p: "O site funciona bem no celular?",
    r: "Sim. Todos os projetos são pensados primeiro para o celular, que é onde a maioria dos clientes vai abrir o seu link.",
  },
  {
    p: "Posso usar o link do site no Instagram e no Google?",
    r: "Pode e deve. O link vai na bio do Instagram, no seu perfil do Google e em qualquer lugar onde você divulga o negócio.",
  },
];

export function Faq() {
  return (
    <section id="duvidas" aria-labelledby="duvidas-titulo" className="theme-light py-24 md:py-32">
      <div className="container-page grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
        <Reveal>
          <p className="eyebrow">Dúvidas</p>
          <h2 id="duvidas-titulo" className="display mt-4 text-[42px] md:text-[56px]">
            Perguntas frequentes.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <Accordion type="single" collapsible className="border-t border-line">
            {perguntas.map((item, i) => (
              <AccordionItem key={i} value={`q${i}`}>
                <AccordionTrigger>{item.p}</AccordionTrigger>
                <AccordionContent>{item.r}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
