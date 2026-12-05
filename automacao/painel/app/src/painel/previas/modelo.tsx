import type { RamoId, Subnicho } from "../leads";
import type { Tema } from "../Demonstracao";
import { ESCRITA, PaginaPremium, familiaDe } from "../SitePremium";
import { ModeloAcai } from "./ModeloAcai";
import { ModeloBarbearia } from "./ModeloBarbearia";
import { ModeloBebidas, douradoDe } from "./ModeloBebidas";
import { ModeloCuidado, type JeitoCuidado } from "./ModeloCuidado";
import { ModeloComida } from "./ModeloComida";
import { ModeloEditorial } from "./ModeloEditorial";
import { ModeloFeira } from "./ModeloFeira";
import { ModeloPadaria } from "./ModeloPadaria";
import { ModeloServico } from "./ModeloServico";
import { ModeloTreino } from "./ModeloTreino";
import type { PropsModelo } from "./partes";

// Qual desenho de prévia cada ramo usa. Os ramos que ainda não ganharam modelo próprio
// continuam no "clássico" (PaginaPremium) até a próxima rodada.

export type Modelo = "feira" | "padaria" | "acai" | "comida" | "bebidas" | "treino" | "editorial" | "noite" | "barbearia" | "servico" | "cuidado" | "classico";

const COMIDA: RamoId[] = ["acai", "pizzaria", "hamburgueria", "padaria", "restaurante"];
const TREINO: RamoId[] = ["academia", "crossfit", "luta", "danca", "natacao"];
const EDITORIAL: RamoId[] = ["moda", "otica", "papelaria", "salao", "pilates", "yoga", "festa", "geral"];
const NOITE: RamoId[] = ["estetica", "massagem"];
const SERVICO: RamoId[] = ["oficina", "construcao", "servicos", "lavajato"];
const CUIDADO: RamoId[] = ["saude", "dentista", "fisioterapia", "pet", "escola", "escritorio", "farmacia"];
const SUB_EDITORIAL = ["cosmeticos", "floricultura", "variedades", "moveis", "unhas", "cilios", "fotografia"];

function jeitoCuidado(ramo: RamoId, sub: Subnicho | null): JeitoCuidado {
  if (ramo === "farmacia" || ["racao", "agro", "aquario"].includes(sub?.id ?? "")) return "loja";
  if (ramo === "escola") return "escola";
  if (sub?.id === "imobiliaria") return "imovel";
  return "consulta";
}

export function modeloDe(ramo: RamoId, sub: Subnicho | null): Modelo {
  if (sub) {
    if (["hortifruti", "naturais"].includes(sub.id)) return "feira";
    if (sub.ramo === "padaria") return "padaria";
    if (sub.ramo === "acai") return "acai";
    if (COMIDA.includes(sub.ramo)) return "comida";
    if (sub.id === "pousada") return "noite";
    if (SUB_EDITORIAL.includes(sub.id)) return "editorial";
    if (sub.id === "tatuagem") return "barbearia";
    if (sub.id === "grafica") return "servico";
    if (["pesca", "autopecas"].includes(sub.id) || sub.ramo === "mercado") return "bebidas";
  }
  if (ramo === "padaria") return "padaria";
  if (ramo === "acai") return "acai";
  if (COMIDA.includes(ramo)) return "comida";
  // Loja de material de construção é depósito, não serviço (as subs dela, serralheria etc., são serviço)
  if (ramo === "mercado" || (ramo === "construcao" && !sub)) return "bebidas";
  if (TREINO.includes(ramo)) return "treino";
  if (EDITORIAL.includes(ramo)) return "editorial";
  if (NOITE.includes(ramo)) return "noite";
  if (ramo === "barbearia") return "barbearia";
  if (SERVICO.includes(ramo)) return "servico";
  if (CUIDADO.includes(ramo)) return "cuidado";
  return "classico";
}

/** As famílias de fonte que a foto precisa embutir (a foto não enxerga as fontes da tela). */
export function fontesDaPrevia(ramo: RamoId, sub: Subnicho | null, t: Tema): string[] {
  const doTema = /"([^"]+)"/.exec(t.fonte)?.[1];
  switch (modeloDe(ramo, sub)) {
    case "padaria":
      return ["Fraunces", "Caveat"];
    case "feira":
      return ["Outfit"];
    case "acai":
      return ["Outfit", "Yellowtail"];
    case "comida":
      return ["Anton", "Fraunces", "Kaushan Script"];
    case "treino":
      return ["Anton"];
    case "barbearia":
      return ["Oswald"];
    case "servico":
      return ["Bricolage Grotesque"];
    case "cuidado":
      return doTema ? [doTema] : [];
    case "bebidas":
    case "editorial":
    case "noite":
      return ["Cormorant Garamond"];
    default:
      return [ESCRITA[familiaDe(ramo, sub)], ...(doTema ? [doTema] : [])];
  }
}

export function Previa(props: PropsModelo & { ramo: RamoId; sub: Subnicho | null }) {
  const { ramo, sub, ...p } = props;
  const modelo = modeloDe(ramo, sub);
  if (modelo === "feira") return <ModeloFeira {...p} />;
  if (modelo === "padaria") return <ModeloPadaria {...p} />;
  if (modelo === "acai") return <ModeloAcai {...p} />;
  if (modelo === "comida") return <ModeloComida {...p} pilulas={ramo === "hamburgueria"} />;
  if (modelo === "bebidas") return <ModeloBebidas {...p} dourado={douradoDe(ramo, sub)} />;
  // Faixa só nas artes com graduação por faixa (boxe, muay thai e capoeira não usam).
  if (modelo === "treino") return <ModeloTreino {...p} faixa={ramo === "luta" && !["boxe", "muaythai", "capoeira"].includes(sub?.id ?? "")} />;
  if (modelo === "editorial" || modelo === "noite") {
    return <ModeloEditorial {...p} noite={modelo === "noite"} hospedagem={sub?.id === "pousada"} />;
  }
  if (modelo === "barbearia") return <ModeloBarbearia {...p} />;
  if (modelo === "servico") return <ModeloServico {...p} />;
  if (modelo === "cuidado") return <ModeloCuidado {...p} jeito={jeitoCuidado(ramo, sub)} />;
  return <PaginaPremium {...p} familia={familiaDe(ramo, sub)} />;
}
