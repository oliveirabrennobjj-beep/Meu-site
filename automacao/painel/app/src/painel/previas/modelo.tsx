import type { RamoId, Subnicho } from "../leads";
import type { Tema } from "../Demonstracao";
import { ESCRITA, PaginaPremium, familiaDe } from "../SitePremium";
import { ModeloBebidas } from "./ModeloBebidas";
import { ModeloComida } from "./ModeloComida";
import { ModeloEditorial } from "./ModeloEditorial";
import { ModeloTreino } from "./ModeloTreino";
import type { PropsModelo } from "./partes";

// Qual desenho de prévia cada ramo usa. Os ramos que ainda não ganharam modelo próprio
// continuam no "clássico" (PaginaPremium) até a próxima rodada.

export type Modelo = "comida" | "bebidas" | "treino" | "editorial" | "noite" | "classico";

const COMIDA: RamoId[] = ["acai", "pizzaria", "hamburgueria", "padaria", "restaurante"];
const TREINO: RamoId[] = ["academia", "crossfit", "luta", "danca", "natacao"];
const EDITORIAL: RamoId[] = ["moda", "otica", "papelaria", "salao", "pilates", "yoga"];
const NOITE: RamoId[] = ["estetica", "massagem"];
const SUB_EDITORIAL = ["cosmeticos", "floricultura", "variedades", "moveis", "unhas", "cilios"];
const SUB_CLASSICO = ["tatuagem", "grafica", "pesca"];

export function modeloDe(ramo: RamoId, sub: Subnicho | null): Modelo {
  if (sub) {
    if (COMIDA.includes(sub.ramo)) return "comida";
    if (sub.id === "pousada") return "noite";
    if (SUB_EDITORIAL.includes(sub.id)) return "editorial";
    if (SUB_CLASSICO.includes(sub.id)) return "classico";
    if (sub.ramo === "mercado") return "bebidas";
  }
  if (COMIDA.includes(ramo)) return "comida";
  if (ramo === "mercado") return "bebidas";
  if (TREINO.includes(ramo)) return "treino";
  if (EDITORIAL.includes(ramo)) return "editorial";
  if (NOITE.includes(ramo)) return "noite";
  return "classico";
}

/** As famílias de fonte que a foto precisa embutir (a foto não enxerga as fontes da tela). */
export function fontesDaPrevia(ramo: RamoId, sub: Subnicho | null, t: Tema): string[] {
  const doTema = /"([^"]+)"/.exec(t.fonte)?.[1];
  switch (modeloDe(ramo, sub)) {
    case "comida":
      return ["Anton", "Fraunces", "Kaushan Script"];
    case "treino":
      return ["Anton"];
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
  if (modelo === "comida") return <ModeloComida {...p} />;
  if (modelo === "bebidas") return <ModeloBebidas {...p} sub={sub} />;
  if (modelo === "treino") return <ModeloTreino {...p} />;
  if (modelo === "editorial" || modelo === "noite") {
    return <ModeloEditorial {...p} noite={modelo === "noite"} hospedagem={sub?.id === "pousada"} />;
  }
  return <PaginaPremium {...p} familia={familiaDe(ramo, sub)} />;
}
