export const prioridades = ["baixa", "media", "alta"];

export const rotulosPrioridade = {
  baixa: "baixa",
  media: "média",
  alta: "alta",
};

export const statusLista = ["aberto", "em andamento", "resolvido"];

export function capitalizarPrimeiraLetra(texto) {
  if (!texto) {
    return "";
  }

  const limpo = String(texto).trim();
  if (!limpo) {
    return "";
  }

  const primeiraLetra = limpo.charAt(0).toUpperCase();
  const resto = limpo.slice(1);

  return primeiraLetra + resto;
}

export function emailValido(email) {
  if (!email) {
    return false;
  }

  const texto = String(email).trim();
  const padraoEmail = /^[^\s@]+@[^\s@]+$/;

  return padraoEmail.test(texto);
}

export function formatarData(iso) {
  const data = new Date(iso);

  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
}