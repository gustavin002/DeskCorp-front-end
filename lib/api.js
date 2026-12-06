"use client";

import { pegarToken, sair } from "./sessao";

const urlEnv = process.env.NEXT_PUBLIC_API_URL;
let urlBase = "https://deskcorp.onrender.com";
if (urlEnv) {
  urlBase = urlEnv;
}
const API_URL = urlBase.replace(/\/$/, "");

export async function requisicao(
  caminho,
  { metodo = "GET", corpo, autenticado = false } = {}
) {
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

  let corpoJson = undefined;
  if (corpo !== undefined) {
    corpoJson = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers: headers,
      body: corpoJson,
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
    if (resposta.status === 401 && token) {
      sair();
    }

    let mensagemBase = `Erro na requisição (${resposta.status})`;
    if (dados && dados.erro) {
      mensagemBase = dados.erro;
    }

    let listaDetalhes = undefined;
    if (dados) {
      listaDetalhes = dados.detalhes;
    }

    let detalhesTexto = "";
    if (Array.isArray(listaDetalhes) && listaDetalhes.length > 0) {
      detalhesTexto = `: ${listaDetalhes.join("; ")}`;
    }

    const err = new Error(`${mensagemBase}${detalhesTexto}`);
    err.status = resposta.status;
    err.detalhes = listaDetalhes;
    throw err;
  }

  return dados;
}