"use client";

import { pegarToken, sair } from "./sessao";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333"
).replace(/\/$/, "");

export async function requisicao(caminho, { metodo = "GET", corpo, autenticado = false } = {}) {
  const headers = {};
  const token = pegarToken();

  if (corpo !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (autenticado || token) {
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    const err = new Error(
      "Não foi possível conectar ao servidor. Verifique se a API está ligada."
    );
    err.status = 0;
    throw err;
  }

  if (resposta.status === 204) {
    return null;
  }

  const texto = await resposta.text();
  let dados = null;
  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = null;
    }
  }

  if (!resposta.ok) {
    // Se tinha token e a API devolveu 401, a sessão expirou ou ficou inválida
    if (resposta.status === 401 && token) {
      sair();
    }

    const mensagemBase = dados?.erro || `Erro na requisição (${resposta.status})`;
    const detalhes =
      Array.isArray(dados?.detalhes) && dados.detalhes.length > 0
        ? `: ${dados.detalhes.join("; ")}`
        : "";

    const err = new Error(`${mensagemBase}${detalhes}`);
    err.status = resposta.status;
    err.detalhes = dados?.detalhes;
    throw err;
  }

  return dados;
}