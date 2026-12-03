export const prioridades = ["baixa", "media", "alta"];

export const rotulosPrioridade = {
  baixa: "baixa",
  media: "média",
  alta: "alta",
};

export const statusLista = ["aberto", "em andamento", "resolvido"];

export function capitalizarPrimeiraLetra(texto) {
  if (!texto) return "";
  const limpo = String(texto).trim();
  if (!limpo) return "";
  return limpo.charAt(0).toUpperCase() + limpo.slice(1);
}

export function emailValido(email) {
  return /^[^\s@]+@[^\s@]+$/.test(String(email || "").trim());
}

export function formatarData(iso) {
  return new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
}