import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleHelp,
  TriangleAlert,
  Copy,
  UserRound,
  ExternalLink,
  Handshake,
  Instagram,
  Pencil,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MessageCircle,
  MonitorSmartphone,
  Search,
  Send,
  Star,
  X,
} from "lucide-react";
import {
  BlockButton,
  BlockDrawer,
  IconButton,
  InitialsAvatar,
  buttonClass,
  fieldClass,
} from "@/components/ui/app-dashboard-shell-utils/app-block-kit";
import { SegmentedControl, type SegmentOption } from "@/components/ui/dashboard-parts";
import { cn } from "@/lib/utils";
import { Anotar } from "./Anotar";
import { Demonstracao } from "./Demonstracao";
import { SistemaPrevia } from "./SistemaPrevia";
import { guardarTela, telaDa } from "./telaSalva";
import { StatusChip } from "./TabelaLeads";
import {
  MOTIVO_TIRADA,
  RAMOS,
  RAMOS_ESCOLHA,
  SUBNICHOS,
  STATUS,
  buscaInstagram,
  chaveTexto,
  cidadeDe,
  dataEnvio,
  donoConhecido,
  ehCasimiro,
  enderecoCurto,
  podeVisitar,
  situacaoZap,
  lerNumero,
  numeroDaLoja,
  numeroVisivel,
  zapDoLink,
  numeroDeOutroNegocio,
  ramoDe,
  ramoSuspeito,
  recebeuPedidoDeVisita,
  textoCorrecao,
  fmtInt,
  fmtNota,
  instagramDe,
  linkMaps,
  linkWhatsApp,
  numeroConversa,
  podeOferecerDivulgacao,
  textoDivulgacao,
  nadaEnviado,
  textoFinalSistema,
  textoFinalSite,
  motivoTirada,
  ENVIOS,
  sistemaDe,
  textosSistema,
  ofertaInicial,
  proximaOferta,
  paginaDe,
  paraODono,
  statusDe,
  textoGostou,
  textoMensagem,
  tipoDe,
  type Envio,
  type Lead,
  type MotivoTirada,
  type Oferta,
  type Status,
  type Textos,
} from "./leads";

/** De onde veio o contato do dono: cadastro público do CNPJ (ver `dono` em leads.ts). */
function DonoDoCnpj({ lead }: { lead: Lead }) {
  const dono = lead.dono;
  if (!dono) return null;
  const numero = dono.whatsapp ? dono.whatsapp.slice(2).replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3") : "";
  return (
    <p className="flex items-start gap-2 rounded-[12px] border border-[color:var(--bjork-border)] bg-[var(--bjork-accent-soft)] p-3 text-[13px] leading-snug">
      <UserRound aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span>
        {dono.whatsapp
          ? dono.nome
            ? `Celular do dono, ${dono.nome}, no cadastro do CNPJ: ${numero}.`
            : `Outro celular no cadastro do CNPJ da loja: ${numero}. Costuma ser do dono ou do responsável.`
          : `Esse WhatsApp é o do dono${dono.nome ? ` (${dono.nome})` : ""} no cadastro do CNPJ.`}
        <span className="block text-[12px] text-[color:var(--bjork-text-medium)]">
          {dono.whatsapp ? "Pode estar desatualizado: se não responder, mande pra loja." : "Pode falar direto com ele por aqui."}
        </span>
      </span>
    </p>
  );
}

/** O que a página pública do WhatsApp Business disse sobre o número (ver `zap` em leads.ts). */
function ConferenciaZap({
  lead,
  onSalvar,
  onTirar,
  avisar,
}: {
  lead: Lead;
  onSalvar: (id: string, mudanca: Partial<Lead>) => void;
  onTirar: () => void;
  avisar: (texto: string) => void;
}) {
  const [corrigindo, setCorrigindo] = useState(false);
  const [digitado, setDigitado] = useState("");
  const situacao = situacaoZap(lead);
  /** O nome da conta do WhatsApp é de outro tipo de negócio: não é "confira", é "não mande". */
  const outro = numeroDeOutroNegocio(lead);
  const numero = numeroVisivel(numeroDaLoja(lead));
  const nome = lead.zap?.nome ?? "";
  const duvida = situacao === "outroNome" || situacao === "semBusiness";
  const instagram = instagramDe(lead);
  const [cor, fundo, Icone, texto] =
    situacao === "corrigido"
      ? (["var(--blk-success)", "var(--blk-success-soft)", BadgeCheck, `Número corrigido por você: ${numero}.`] as const)
      : situacao === "conferido"
        ? (["var(--blk-success)", "var(--blk-success-soft)", BadgeCheck, `WhatsApp conferido: a conta se chama "${nome}".`] as const)
        : situacao === "confirmado"
          ? ([
              "var(--blk-success)",
              "var(--blk-success-soft)",
              BadgeCheck,
              lead.whatsappInsta
                ? `${numero} é o WhatsApp que a loja põe no Instagram.`
                : zapDoLink(lead)
                  ? `${numero} é o WhatsApp que a própria loja põe na ficha do Google.`
                  : `${numero} está no cadastro do CNPJ da loja.`,
            ] as const)
          : situacao === "outroNome" && outro
            ? ([
                "var(--blk-error)",
                "var(--blk-error-soft)",
                TriangleAlert,
                `Esse número é de outro negócio: no WhatsApp, ${numero} aparece como "${nome}" (${outro.nome.toLowerCase()}). A mensagem de ${ramoDe(lead).nome.toLowerCase()} iria pra pessoa errada.`,
              ] as const)
          : situacao === "outroNome"
            ? ([
                "var(--blk-warning)",
                "var(--blk-warning-soft)",
                TriangleAlert,
                `Cuidado: no WhatsApp, ${numero} aparece como "${nome}". Pode ser de outra pessoa. Confira no Instagram antes de mandar.`,
              ] as const)
            : ([
                "var(--blk-warning)",
                "var(--blk-warning-soft)",
                CircleHelp,
                `Número não confirmado: ${numero} veio do Google e não tem WhatsApp Business. Pode ser de outra pessoa ou nem ter WhatsApp. Se der "convidar para o WhatsApp", pegue o certo no Instagram.`,
              ] as const);
  if (!situacao) return null;
  const salvar = () => {
    const n = lerNumero(digitado);
    if (!n) return avisar("Número inválido: coloque o DDD (ex.: 22 99999-0000)");
    onSalvar(lead.id, { whatsappCerto: n });
    avisar(`${lead.nome}: agora as mensagens vão para ${numeroVisivel(n)}`);
    setCorrigindo(false);
    setDigitado("");
  };
  return (
    <div className="flex flex-col gap-2 rounded-[10px] px-3 py-2" style={{ background: fundo }}>
      <p className="flex items-start gap-2 text-[12.5px] leading-snug" style={{ color: cor }}>
        <Icone aria-hidden="true" className="mt-px size-4 shrink-0" />
        <span className="[overflow-wrap:anywhere]">{texto}</span>
      </p>
      {(duvida || situacao === "corrigido") && !corrigindo && (
        <div className="flex flex-wrap gap-2">
          {duvida && (
            <a
              href={instagram?.url ?? buscaInstagram(lead)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("secondary", "sm")}
            >
              {instagram ? <Instagram aria-hidden="true" /> : <Search aria-hidden="true" />}
              {instagram ? "Ver no Instagram" : "Buscar Instagram"}
            </a>
          )}
          <BlockButton variant="secondary" size="sm" onClick={() => setCorrigindo(true)}>
            <Pencil aria-hidden="true" />
            {situacao === "corrigido" ? "Trocar número" : "Corrigir número"}
          </BlockButton>
          {outro && (
            <BlockButton variant="secondary" size="sm" onClick={onTirar}>
              Tirar da lista
            </BlockButton>
          )}
          {situacao === "corrigido" && (
            <BlockButton
              variant="ghost"
              size="sm"
              onClick={() => {
                onSalvar(lead.id, { whatsappCerto: null });
                avisar(`${lead.nome}: voltou para o número do Google`);
              }}
            >
              Voltar ao do Google
            </BlockButton>
          )}
        </div>
      )}
      {corrigindo && (
        <div className="flex flex-wrap gap-2">
          <input
            autoFocus
            inputMode="tel"
            value={digitado}
            onChange={(e) => setDigitado(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && salvar()}
            placeholder="WhatsApp certo, com DDD"
            aria-label="WhatsApp certo da loja, com DDD"
            className={cn(fieldClass, "h-9 min-w-0 flex-1 text-[13.5px]")}
          />
          <BlockButton size="sm" onClick={salvar}>
            Salvar
          </BlockButton>
          <BlockButton variant="ghost" size="sm" onClick={() => setCorrigindo(false)}>
            Cancelar
          </BlockButton>
        </div>
      )}
    </div>
  );
}

const DESFECHOS: [Status, string][] = [
  ["respondeu", "Respondeu"],
  ["fechou", "Fechou"],
  ["depois", "Mais pra frente"],
  ["nao", "Não quer"],
  ["enviado", "Sem resposta"],
  ["novo", "Não enviei"],
];

const OFERTA: Record<Envio, { nome: string; oferecer: string; enviada: string; feito: string }> = {
  // O sistema da loja (horário marcado ou controle de alunos); o nome no botão vem de textosSistema.
  agenda: {
    nome: "Sistema",
    oferecer: "Oferecer o sistema",
    enviada: "Sistema: mensagem já enviada",
    feito: "Mensagem do sistema enviada",
  },
  placa: {
    nome: "Placa",
    oferecer: "Oferecer a placa de avaliações",
    enviada: "Placa: mensagem já enviada",
    feito: "Mensagem da placa enviada",
  },
  site: {
    nome: "Site",
    oferecer: "Oferecer o site",
    enviada: "Site: mensagem já enviada",
    feito: "Mensagem do site enviada",
  },
  dono: {
    nome: "Dono",
    oferecer: "Pedir para falar com o dono",
    enviada: "Dono: pedido já enviado",
    feito: "Pedido para falar com o dono enviado",
  },
};

const AS_DUAS: SegmentOption<Oferta> = {
  id: "ambas",
  label: "AS DUAS",
  long: "Oferecer site e placa na mesma mensagem",
};

function quando(iso: string) {
  const data = new Date(iso);
  if (data.toDateString() === new Date().toDateString()) return "hoje";
  return `em ${data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
}

const rotuloCampo = "mb-1.5 text-[12.5px] font-medium text-[color:var(--bjork-text-muted)]";

/** Ficha de um comércio: mensagem pronta, envio pelo WhatsApp e o que aconteceu depois. */
export function FichaLead({
  lead,
  textos,
  proximo,
  onFechar,
  onSalvar,
  onAbrir,
  avisar,
  agenda,
}: {
  lead: Lead | null;
  textos: Textos;
  /** Próximo comércio ainda sem contato, na mesma cidade. */
  proximo: Lead | null;
  onFechar: () => void;
  onSalvar: (id: string, mudanca: Partial<Lead>) => void;
  onAbrir: (lead: Lead) => void;
  avisar: (texto: string) => void;
  /** Seção da agenda dessa loja (próximo horário, agendar, pedir horário). */
  agenda?: (lead: Lead) => ReactNode;
}) {
  // Guarda o último comércio para o conteúdo não sumir enquanto a ficha desce.
  const [mostrado, setMostrado] = useState(lead);
  useEffect(() => {
    if (lead) setMostrado(lead);
  }, [lead]);
  const atual = lead ?? mostrado;

  return (
    <BlockDrawer
      open={lead !== null}
      onClose={onFechar}
      label={atual ? `Ficha de ${atual.nome}` : "Ficha"}
      side="bottom"
    >
      {atual && (
        <Conteudo
          key={atual.id}
          lead={atual}
          textos={textos}
          proximo={proximo}
          onFechar={onFechar}
          onSalvar={onSalvar}
          onAbrir={onAbrir}
          avisar={avisar}
          agenda={agenda}
        />
      )}
    </BlockDrawer>
  );
}

function Conteudo({
  lead,
  textos,
  proximo,
  onFechar,
  onSalvar,
  onAbrir,
  avisar,
  agenda,
}: {
  lead: Lead;
  textos: Textos;
  proximo: Lead | null;
  onFechar: () => void;
  onSalvar: (id: string, mudanca: Partial<Lead>) => void;
  onAbrir: (lead: Lead) => void;
  avisar: (texto: string) => void;
  agenda?: (lead: Lead) => ReactNode;
}) {
  const status = statusDe(lead);
  const novo = status === "novo";
  // Só em loja marcada como "dá pra ir" as mensagens pedem visita; o resto vai por WhatsApp.
  const daqui = podeVisitar(lead);
  const corrigir = !daqui && recebeuPedidoDeVisita(lead) && !lead.corrigidoEm;
  // Se o app fechou sem querer com esta ficha aberta, volta a mensagem escolhida e o que estava aberto.
  const [guardada] = useState(() => telaDa(lead.id));
  const [escolhida, setOferta] = useState<Oferta>(() => {
    const o = guardada?.oferta;
    return o === "ambas" || ENVIOS.includes(o as Envio) ? (o as Oferta) : ofertaInicial(lead);
  });
  const [demo, setDemo] = useState(guardada?.demo ?? false);
  const [verSistema, setVerSistema] = useState(guardada?.sistema ?? false);
  useEffect(() => guardarTela({ fichaId: lead.id, oferta: escolhida, demo, sistema: verSistema }), [lead.id, escolhida, demo, verSistema]);
  // Número de outro negócio: os botões de enviar só aparecem depois de "Mandar mesmo assim" (vale só nesta abertura da ficha).
  const [liberado, setLiberado] = useState(false);
  const bloqueado = numeroDeOutroNegocio(lead) !== null && !liberado;
  // Fora de Casimiro a oferta é o site; nos ramos com sistema, também o sistema.
  const agendaOk = sistemaDe(lead) !== null;
  const sis = textosSistema(lead);
  const oferta: Oferta = !daqui ? (agendaOk && escolhida === "agenda" ? "agenda" : "site") : escolhida;
  const site = dataEnvio(lead, "site");
  const placa = dataEnvio(lead, "placa");
  // "As duas" conta como enviada quando site e placa já foram (juntas ou uma de cada vez).
  const ambasEnviada = site && placa ? (site > placa ? site : placa) : null;
  const enviada = oferta === "ambas" ? ambasEnviada : dataEnvio(lead, oferta);
  const chave = chaveTexto(lead, oferta);
  const continuacao =
    chave === "depoisPlaca" || chave === "depoisSite" || chave === "depoisDono" || chave === "depoisAgenda";
  const textoLoja = textoMensagem(textos, lead, oferta);
  // Com o dono conhecido (celular dele ou WhatsApp da loja que é dele), a mensagem já chama pelo nome.
  const comDono = donoConhecido(lead);
  const celularDono = lead.dono?.whatsapp ?? "";
  const mensagem = comDono ? paraODono(textoLoja, lead) : textoLoja;
  const opcoes: SegmentOption<Oferta>[] = [
    // Fica sempre na lista: se o WhatsApp não abrir, dá para voltar nela e mandar de novo.
    ambasEnviada ? { id: "ambas", label: "AS DUAS ✓", long: "As duas: mensagem já enviada" } : AS_DUAS,
    ...(["placa", "site", "dono"] as const).filter((id) => id !== "dono" || !comDono || dataEnvio(lead, "dono")).map(opcao),
    ...(agendaOk ? [opcao("agenda")] : []),
  ];
  // Loja de distrito ou de fora: só WhatsApp, com site ou sistema.
  const opcoesFora = [opcao("agenda"), opcao("site")];

  function opcao(id: Envio): SegmentOption<Oferta> {
    const feita = dataEnvio(lead, id) !== null;
    if (id === "agenda") return { id, label: `${sis.botao}${feita ? " ✓" : ""}`, long: feita ? OFERTA.agenda.enviada : sis.oferecer };
    return {
      id,
      label: `${OFERTA[id].nome.toUpperCase()}${feita ? " ✓" : ""}`,
      long: feita ? OFERTA[id].enviada : OFERTA[id].oferecer,
    };
  }

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensagem);
      avisar("Mensagem copiada");
    } catch {
      avisar("Não deu para copiar. Segure no texto e copie.");
    }
  };

  const registrarContato = (canal: "whatsapp" | "pessoal", para?: "dono" | "loja") => {
    const agora = new Date().toISOString();
    const enviados: Partial<Record<Envio, string>> = {};
    for (const id of ENVIOS) {
      const anterior = dataEnvio(lead, id);
      if ((oferta === "ambas" && (id === "site" || id === "placa")) || oferta === id) enviados[id] = agora;
      else if (anterior) enviados[id] = anterior;
    }
    onSalvar(lead.id, {
      // Mandar a segunda oferta não desfaz o que já foi marcado (respondeu, fechou…).
      ...(novo ? { status: "enviado" } : {}),
      enviadoEm: agora,
      produto: oferta,
      canal,
      enviados,
      ...(daqui ? { pediuVisita: true } : {}),
      ...(para && celularDono ? { enviadoPara: para } : {}),
    });
    // Já deixa escolhida a próxima mensagem (a oferta que falta, depois o pedido para falar com o dono).
    setOferta(proximaOferta(lead, oferta));
  };

  const mudarStatus = (para: Status) => {
    onSalvar(
      lead.id,
      para === "novo"
        ? { status: para, enviadoEm: "", enviados: { site: "", placa: "", agenda: "", dono: "" } }
        : { status: para },
    );
    avisar(`${lead.nome}: ${STATUS[para].label.toLowerCase()}`);
  };

  const ramo = ramoDe(lead);
  const suspeito = ramoSuspeito(lead);
  /** "ramo" escolhido na ficha (sub-nicho volta a ser detectado) ou, na prévia, "ramo/sub-nicho" e "ramo" puro (estilo geral). */
  const mudarRamo = (valor: string, daPrevia = false) => {
    const [id, subId] = valor.split("/");
    const novoRamo = RAMOS.find((r) => r.id === id);
    if (!novoRamo) return;
    const subnicho = subId ?? (daPrevia ? "" : null);
    if (novoRamo.id === ramo.id && (lead.subnicho ?? null) === subnicho) return;
    onSalvar(lead.id, {
      ramo: novoRamo.id,
      subnicho,
      // O tipo do Google fica quando já é desse ramo (ex.: "Muay Thai" numa academia de luta).
      // Voltar pro "geral" limpa o tipo que o próprio painel pôs ao trocar de estilo antes (senão o rótulo fica do estilo velho).
      ...(novoRamo.id === "geral"
        ? RAMOS.some((r) => r.id !== "geral" && r.nome === lead.tipo)
          ? { tipo: "" }
          : {}
        : novoRamo.tipo.test(lead.tipo ?? "")
          ? {}
          : { tipo: novoRamo.nome }),
    });
    const sub = SUBNICHOS.find((x) => x.id === subId);
    avisar(`${lead.nome}: ${(sub?.nome ?? novoRamo.opcao ?? novoRamo.nome).toLowerCase()}`);
  };

  const tirada = motivoTirada(lead);
  const tirar = (motivo: MotivoTirada) => {
    onSalvar(lead.id, { tirada: { motivo, em: new Date().toISOString() } });
    avisar(`${lead.nome} saiu da lista: ${MOTIVO_TIRADA[motivo].frase}`);
    if (proximo) onAbrir(proximo);
    else onFechar();
  };

  return (
    <>
      <div aria-hidden="true" className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-[var(--bjork-border-strong)]" />
      <header className="flex shrink-0 items-start gap-3 px-5 pb-3 pt-3">
        <InitialsAvatar name={lead.nome} size={42} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-semibold leading-tight tracking-[-0.01em] [overflow-wrap:anywhere]">
            {lead.nome}
          </h2>
          <p className="mt-0.5 text-[13px] text-[color:var(--bjork-text-muted)]">
            {tipoDe(lead)} · {cidadeDe(lead)}
          </p>
          {enderecoCurto(lead) && (
            <p className="mt-0.5 text-[12px] leading-snug text-[color:var(--bjork-text-soft)] [overflow-wrap:anywhere]">
              {enderecoCurto(lead)}
            </p>
          )}
        </div>
        <IconButton label="Fechar ficha" onClick={onFechar}>
          <X />
        </IconButton>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-6">
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
          <div>
            <dt className="sr-only">Situação</dt>
            <dd>
              <StatusChip status={status} longo />
            </dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-[color:var(--bjork-text-muted)]">Nota</dt>
            <dd className="font-mono font-medium tabular-nums">
              {lead.nota != null && (
                <Star
                  aria-hidden="true"
                  className="mr-1 inline size-3.5 -translate-y-px fill-[var(--bjork-accent)] text-[color:var(--bjork-accent)]"
                />
              )}
              {fmtNota(lead.nota)}
            </dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-[color:var(--bjork-text-muted)]">Avaliações</dt>
            <dd className="font-mono font-medium tabular-nums">{fmtInt(lead.avaliacoes)}</dd>
          </div>
          {lead.telefone && (
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[color:var(--bjork-text-muted)]">Telefone</dt>
              <dd className="select-all font-mono tabular-nums">{lead.telefone}</dd>
            </div>
          )}
        </dl>

        <ConferenciaZap lead={lead} onSalvar={onSalvar} onTirar={() => tirar("numeroErrado")} avisar={avisar} />

        {tirada && (
          <div className="flex flex-col gap-2 rounded-[12px] border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-surface)] p-3">
            <p className="text-[13px] leading-snug">
              Tirada da lista {lead.tirada?.em ? quando(lead.tirada.em) : ""}: {MOTIVO_TIRADA[tirada].frase}. Não
              aparece nas listas nem conta nos números do painel.
            </p>
            <BlockButton
              variant="secondary"
              className="w-full"
              onClick={() => {
                onSalvar(lead.id, { tirada: null });
                avisar(`${lead.nome} voltou pra lista`);
              }}
            >
              Voltar pra lista
            </BlockButton>
          </div>
        )}

        <SobreALoja lead={lead} />
        <BlockButton variant="secondary" size="lg" className="w-full" onClick={() => setDemo(true)}>
          <MonitorSmartphone aria-hidden="true" />
          Mostrar demonstração do site
        </BlockButton>
        {demo && (
          <Demonstracao lead={lead} onFechar={() => setDemo(false)} onRamo={(v) => mudarRamo(v, true)} />
        )}
        {agendaOk && (
          <BlockButton variant="secondary" size="lg" className="w-full" onClick={() => setVerSistema(true)}>
            <LayoutDashboard aria-hidden="true" />
            Mostrar o sistema ({sis.nome})
          </BlockButton>
        )}
        {verSistema && (
          <SistemaPrevia
            lead={lead}
            onFechar={() => setVerSistema(false)}
          />
        )}
        <label className="-mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <span className="text-[13px] font-medium">
            Ramo da loja
            <span className="block text-[12px] font-normal text-[color:var(--bjork-text-muted)]">
              Muda a prévia e o texto da mensagem
            </span>
          </span>
          <select
            value={ramo.id}
            onChange={(e) => mudarRamo(e.target.value)}
            className="h-10 min-w-0 max-w-full cursor-pointer rounded-[10px] border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-field)] px-3 text-[13.5px] font-medium text-[color:var(--bjork-text)] focus-visible:border-[color:var(--bjork-accent)] focus-visible:outline-none"
          >
            {RAMOS_ESCOLHA.map((r) => (
              <option key={r.id} value={r.id}>
                {r.opcao ?? r.nome}
              </option>
            ))}
          </select>
        </label>

        {suspeito && (
          <div
            role="note"
            className="-mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[12px] border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-accent-soft)] px-3 py-2.5"
          >
            <p className="text-[13px] leading-snug">
              O nome parece de <strong>{(suspeito.opcao ?? suspeito.nome).toLowerCase()}</strong>, mas o Google cadastrou
              como {ramo.nome.toLowerCase()}.
            </p>
            <button type="button" onClick={() => mudarRamo(suspeito.id)} className={buttonClass("secondary", "sm")}>
              Usar {(suspeito.opcao ?? suspeito.nome).toLowerCase()}
            </button>
          </div>
        )}

        {ehCasimiro(lead) && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="text-[13px] font-medium">Dá pra ir lá pessoalmente?</p>
            <SegmentedControl
              value={daqui ? "sim" : "nao"}
              onChange={(valor) => {
                const visita = valor === "sim";
                onSalvar(lead.id, { visita });
                setOferta(ofertaInicial({ ...lead, visita }));
              }}
              options={[
                { id: "nao", label: "NÃO", long: "Não dá pra ir: mensagem só por WhatsApp" },
                { id: "sim", label: "SIM", long: "Dá pra ir: mensagem pedindo visita" },
              ]}
              label="Dá pra ir lá pessoalmente"
            />
          </div>
        )}

        {corrigir && (
          <div className="flex flex-col gap-2 rounded-[12px] border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-accent-soft)] p-3">
            <p className="text-[13px] leading-snug">
              Essa loja recebeu mensagem pedindo visita. Avise que a conversa segue por aqui:
            </p>
            <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[color:var(--bjork-text-medium)]">
              {textoCorrecao(lead)}
            </p>
            <a
              href={linkWhatsApp(lead, textoCorrecao(lead))}
              target="_blank"
              rel="noopener noreferrer"
              // Depois do toque: salvar tira este link da tela, e link fora da tela pode não abrir.
              onClick={() => window.setTimeout(() => onSalvar(lead.id, { corrigidoEm: new Date().toISOString() }), 0)}
              className={buttonClass("primary", "lg", "w-full")}
            >
              <Send aria-hidden="true" />
              Mandar a correção
            </a>
          </div>
        )}

        {(novo || daqui || status === "enviado") && (
          <>
            {daqui && (
              <div className="flex flex-col gap-2">
                <p className="text-[13px] text-[color:var(--bjork-text-medium)]">
                  {novo
                    ? "É daqui: vale ir falar com o dono."
                    : (["placa", "site", "agenda", "dono"] as const)
                        .flatMap((id) => {
                          const data = dataEnvio(lead, id);
                          if (id === "dono") return data ? [`Dono: pedido ${quando(data)}`] : [];
                          if (id === "agenda" && !agendaOk) return [];
                          return [`${OFERTA[id].nome}: ${data ? `enviada ${quando(data)}` : "falta enviar"}`];
                        })
                        .join(" · ")}
                </p>
                <SegmentedControl
                  value={oferta}
                  onChange={setOferta}
                  options={opcoes}
                  label="O que oferecer"
                />
              </div>
            )}
            {!daqui && agendaOk && (
              <SegmentedControl value={oferta} onChange={setOferta} options={opcoesFora} label="O que oferecer" />
            )}
            <div>
              <h3 className={rotuloCampo}>
                {!daqui
                  ? continuacao
                    ? `Continuação da conversa, sem repetir o oi (${sis.nome})`
                    : `Mensagem pronta (${oferta === "agenda" ? sis.nome : "site"})`
                  : continuacao
                    ? `Continuação da conversa, sem repetir o oi (${OFERTA[oferta === "ambas" ? "site" : oferta].nome.toLowerCase()})`
                    : oferta === "dono"
                      ? "Mensagem pedindo para falar com o dono"
                      : `Mensagem para marcar a visita (${oferta === "ambas" ? "site e placa" : oferta === "agenda" ? sis.nome : oferta})`}
              </h3>
              <p className="max-h-[210px] select-text overflow-y-auto whitespace-pre-wrap rounded-[12px] border border-[color:var(--bjork-border)] bg-[var(--bjork-field-inset)] p-3 text-[13.5px] leading-relaxed text-[color:var(--bjork-text-medium)] [overflow-wrap:anywhere]">
                {mensagem}
              </p>
            </div>
            {enviada && (
              <p
                className="-mt-1 flex items-center gap-1.5 text-[13px] font-medium"
                style={{ color: "var(--blk-success)" }}
              >
                <Check aria-hidden="true" className="size-4" />
                {oferta === "ambas" ? "Mensagem das duas ofertas enviada" : OFERTA[oferta].feito} {quando(enviada)}.
              </p>
            )}
            {comDono && <DonoDoCnpj lead={lead} />}
            {bloqueado ? (
              <BlockButton size="lg" variant="secondary" className="w-full" onClick={() => setLiberado(true)}>
                <TriangleAlert aria-hidden="true" style={{ color: "var(--blk-error)" }} />
                Mandar mesmo assim
              </BlockButton>
            ) : (
              <>
            {celularDono && (
              <a
                href={linkWhatsApp(lead, mensagem, celularDono)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => window.setTimeout(() => registrarContato("whatsapp", "dono"), 0)}
                className={buttonClass(enviada ? "secondary" : "primary", "lg", "w-full")}
              >
                <Send aria-hidden="true" />
                {lead.dono?.nome
                  ? enviada ? "Enviar de novo pro dono" : `Enviar pro dono (${lead.dono.nome})`
                  : enviada ? "Enviar de novo pro celular do CNPJ" : "Enviar pro celular do CNPJ"}
              </a>
            )}
            <a
              href={linkWhatsApp(lead, celularDono ? textoLoja : mensagem)}
              target="_blank"
              rel="noopener noreferrer"
              // Registrar troca a mensagem da tela, e com ela o endereço deste link. Fica para depois
              // do toque: assim o WhatsApp abre com o texto que o Brenno viu, não com o próximo.
              onClick={() => window.setTimeout(() => registrarContato("whatsapp", "loja"), 0)}
              className={buttonClass(enviada || celularDono ? "secondary" : "primary", "lg", "w-full")}
            >
              <Send aria-hidden="true" />
              {celularDono ? "Mandar pra loja" : enviada ? "Enviar de novo" : "Enviar no WhatsApp"}
            </a>
              </>
            )}
            <div className="flex flex-wrap gap-2">
              {daqui && !enviada && (
                <BlockButton
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    registrarContato("pessoal");
                    avisar("Anotado. Agora marque o que aconteceu.");
                  }}
                >
                  <Handshake aria-hidden="true" />
                  Falei pessoalmente
                </BlockButton>
              )}
              <BlockButton variant="secondary" className="flex-1" onClick={copiar}>
                <Copy aria-hidden="true" />
                Copiar mensagem
              </BlockButton>
            </div>
            {daqui && novo && <RoteiroPresencial placa={oferta !== "site"} />}
          </>
        )}

        {!novo && (
          <>
            {status === "enviado" && proximo && (
              <BlockButton
                size="lg"
                // Com oferta ainda por mandar nesta loja, o destaque fica no botão de enviar.
                variant={daqui && !enviada ? "secondary" : "primary"}
                className="w-full"
                onClick={() => onAbrir(proximo)}
              >
                <span className="truncate">Próximo: {proximo.nome}</span>
                <ArrowRight aria-hidden="true" />
              </BlockButton>
            )}
            {status === "respondeu" && (
              <BlockButton
                size="lg"
                variant={corrigir ? "secondary" : "primary"}
                className="w-full"
                onClick={() => setDemo(true)}
              >
                <Send aria-hidden="true" />
                Mandar prévia do site com foto
              </BlockButton>
            )}
            {status === "respondeu" && (
              <a
                href={linkWhatsApp(lead, textoGostou(textos, lead))}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("ghost", "md", "w-full")}
              >
                Só oferecer a demonstração por texto
              </a>
            )}
            {!nadaEnviado(lead) && status !== "nao" && !tirada && (
              <TextosFinais lead={lead} onSalvar={onSalvar} avisar={avisar} />
            )}
            {podeOferecerDivulgacao(lead) && <OferecerDivulgacao lead={lead} onSalvar={onSalvar} avisar={avisar} />}
            <fieldset>
              <legend className={rotuloCampo}>O que aconteceu?</legend>
              <div className="flex flex-wrap gap-2">
                {DESFECHOS.filter(([para]) => para !== status).map(([para, rotulo]) => (
                  <BlockButton
                    key={para}
                    variant={para === "novo" ? "ghost" : "secondary"}
                    onClick={() => mudarStatus(para)}
                  >
                    {rotulo}
                  </BlockButton>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {!tirada && (
          <fieldset>
            <legend className={rotuloCampo}>Não dá pra falar com essa loja? Tira da lista:</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(MOTIVO_TIRADA) as MotivoTirada[]).map((motivo) => (
                <BlockButton key={motivo} variant="secondary" onClick={() => tirar(motivo)}>
                  {MOTIVO_TIRADA[motivo].botao}
                </BlockButton>
              ))}
            </div>
          </fieldset>
        )}

        {agenda?.(lead)}

        <Anotar lead={lead} onSalvar={onSalvar} avisar={avisar} />
      </div>
    </>
  );
}

/** Depois de mandar a prévia: os textos de fechamento (site e, no ramo com sistema, o sistema). */
function TextosFinais({
  lead,
  onSalvar,
  avisar,
}: {
  lead: Lead;
  onSalvar: (id: string, mudanca: Partial<Lead>) => void;
  avisar: (texto: string) => void;
}) {
  const sistema = textoFinalSistema(lead);
  const itens = [
    { id: "site" as const, nome: "Texto do site", texto: textoFinalSite(lead) },
    ...(sistema ? [{ id: "sistema" as const, nome: "Texto do sistema", texto: sistema }] : []),
  ];
  const marcar = (id: "site" | "sistema") =>
    onSalvar(lead.id, { textoFinal: { ...lead.textoFinal, [id]: new Date().toISOString() } });
  const copiar = async (texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      avisar("Mensagem copiada");
    } catch {
      avisar("Não deu para copiar. Segure no texto e copie.");
    }
  };
  return (
    <div className="flex flex-col gap-2" data-textos-finais>
      <p className={rotuloCampo}>Depois da prévia: o texto final</p>
      {itens.map(({ id, nome, texto }) => {
        const feito = lead.textoFinal?.[id];
        return (
          <div key={id} className="flex gap-2">
            <a
              href={linkWhatsApp(lead, texto, numeroConversa(lead))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => window.setTimeout(() => marcar(id), 0)}
              className={buttonClass("secondary", "md", "flex-1")}
            >
              {feito ? <Check aria-hidden="true" style={{ color: "var(--blk-success)" }} /> : <Send aria-hidden="true" />}
              {feito ? `${nome} enviado ${quando(feito)}` : `Mandar ${nome.toLowerCase()}`}
            </a>
            <IconButton label={`Copiar ${nome.toLowerCase()}`} onClick={() => copiar(texto)}>
              <Copy />
            </IconButton>
          </div>
        );
      })}
    </div>
  );
}

/** Botão discreto: mensagem curta de divulgação (anúncio local), separada do site e da placa. */
function OferecerDivulgacao({
  lead,
  onSalvar,
  avisar,
}: {
  lead: Lead;
  onSalvar: (id: string, mudanca: Partial<Lead>) => void;
  avisar: (texto: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const texto = textoDivulgacao(lead);
  const feita = lead.divulgacaoEm;
  const registrar = () => {
    const agora = new Date().toISOString();
    onSalvar(lead.id, {
      divulgacaoEm: agora,
      historico: [...(lead.historico ?? []), { em: agora, texto: "Ofereceu divulgação (anúncio local chamando no WhatsApp)." }].slice(-20),
    });
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      avisar("Mensagem copiada");
    } catch {
      avisar("Não deu para copiar. Segure no texto e copie.");
    }
  };
  if (!aberto)
    return (
      <BlockButton variant="ghost" className="w-full" onClick={() => setAberto(true)}>
        <Megaphone aria-hidden="true" />
        {feita ? `Divulgação oferecida ${quando(feita)}` : "Oferecer divulgação"}
      </BlockButton>
    );
  return (
    <div className="flex flex-col gap-2 rounded-[12px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-3">
      <p className="text-[12.5px] leading-snug text-[color:var(--bjork-text-muted)]">
        Anúncio aqui na região chamando no WhatsApp da loja. Mensagem curta, à parte do site e da placa.
      </p>
      <p className="select-text whitespace-pre-wrap rounded-[10px] border border-[color:var(--bjork-border)] bg-[var(--bjork-field-inset)] p-2.5 text-[13px] leading-relaxed text-[color:var(--bjork-text-medium)] [overflow-wrap:anywhere]">
        {texto}
      </p>
      <div className="flex gap-2">
        <a
          href={linkWhatsApp(lead, texto, numeroConversa(lead))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Enviar divulgação no WhatsApp"
          onClick={() => window.setTimeout(registrar, 0)}
          className={buttonClass(feita ? "secondary" : "primary", "md", "flex-1")}
        >
          <Send aria-hidden="true" />
          {feita ? "Enviar de novo" : "Enviar no WhatsApp"}
        </a>
        <BlockButton variant="secondary" onClick={copiar}>
          <Copy aria-hidden="true" />
          Copiar
        </BlockButton>
      </div>
    </div>
  );
}

/** Lembrete curto da abordagem presencial (roteiro completo em bn-digital/prospeccao). */
function RoteiroPresencial({ placa }: { placa: boolean }) {
  return (
    <details className="rounded-[12px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-3.5 py-2.5 text-[13px]">
      <summary className="cursor-pointer font-medium">Roteiro para falar pessoalmente</summary>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-snug text-[color:var(--bjork-text-medium)]">
        <li>Chegue com o balcão vazio e peça para falar com o dono.</li>
        <li>
          Abra com: “Você concorda que comércio bem avaliado no Google atrai mais cliente?”
        </li>
        <li>
          {placa
            ? "Encoste o celular na plaquinha e deixe o dono testar na mão dele."
            : "Mostre no celular um site que você já fez e onde fica o botão do WhatsApp."}
        </li>
        <li>Preço só depois que ele disser que faz sentido.</li>
      </ol>
    </details>
  );
}

/** Atalhos para conhecer a loja antes de falar com ela: mapa, Instagram e WhatsApp. */
function SobreALoja({ lead }: { lead: Lead }) {
  const instagram = instagramDe(lead);
  const pagina = paginaDe(lead);
  const temWhatsApp = /\d/.test(numeroDaLoja(lead));
  const outro = (lead.outroWhatsapp ?? "").replace(/\D/g, "");
  const quantos = 2 + (pagina ? 1 : 0) + (temWhatsApp ? 1 : 0) + (outro ? 1 : 0);
  const atalho = buttonClass("secondary", "md", "min-w-0 px-2.5 text-[13px]");
  const nova = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <div>
      <h3 className={rotuloCampo}>Sobre a loja</h3>
      <div className={cn("grid gap-2", quantos === 3 ? "grid-cols-3" : "grid-cols-2")}>
        <a href={linkMaps(lead)} {...nova} aria-label="Ver no Google Maps" className={atalho}>
          <MapPin aria-hidden="true" />
          <span className="truncate">Google Maps</span>
        </a>
        {instagram ? (
          <a
            href={instagram.url}
            {...nova}
            aria-label={`Ver o Instagram ${instagram.arroba}`}
            className={atalho}
          >
            <Instagram aria-hidden="true" />
            <span className="truncate">{instagram.arroba}</span>
          </a>
        ) : (
          <a
            href={buscaInstagram(lead)}
            {...nova}
            aria-label="Buscar Instagram da loja no Google"
            className={atalho}
          >
            <Search aria-hidden="true" />
            <span className="truncate">Buscar Instagram</span>
          </a>
        )}
        {pagina && (
          <a href={pagina} {...nova} aria-label="Ver a página da loja" className={atalho}>
            <ExternalLink aria-hidden="true" />
            <span className="truncate">Página da loja</span>
          </a>
        )}
        {temWhatsApp && (
          <a
            href={linkWhatsApp(lead, "")}
            {...nova}
            aria-label="Abrir o WhatsApp da loja"
            className={atalho}
          >
            <MessageCircle aria-hidden="true" />
            <span className="truncate">WhatsApp</span>
          </a>
        )}
        {outro && (
          <a
            href={`https://wa.me/${outro}`}
            {...nova}
            aria-label={`Abrir o outro número que o Google mostra: ${outro.slice(2)}`}
            className={atalho}
          >
            <MessageCircle aria-hidden="true" />
            <span className="truncate">Outro número</span>
          </a>
        )}
      </div>
    </div>
  );
}
