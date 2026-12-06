"use client";

import { useSyncExternalStore } from "react";

const CHAVE = "sessao";
const EVENTO = "sessao-mudou";

const entrar = (token, nome) => {
  const dados = {
    token: token,
    nome: nome,
  };
  localStorage.setItem(CHAVE, JSON.stringify(dados));
  window.dispatchEvent(new Event(EVENTO));
};

const sair = () => {
  localStorage.removeItem(CHAVE);
  window.dispatchEvent(new Event(EVENTO));
};

const pegarToken = () => {
  try {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) {
      return null;
    }

    const dados = JSON.parse(texto);
    if (!dados) {
      return null;
    }

    if (!dados.token) {
      return null;
    }

    return dados.token;
  } catch {
    return null;
  }
};

const assinar = (avisar) => {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);

  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
};

const lerSnapshotCliente = () => {
  return localStorage.getItem(CHAVE);
};

const lerSnapshotServidor = () => {
  return undefined;
};

const useSessao = () => {
  const texto = useSyncExternalStore(
    assinar,
    lerSnapshotCliente,
    lerSnapshotServidor
  );

  if (texto === undefined) {
    return {
      carregando: true,
      usuario: null,
    };
  }

  if (!texto) {
    return {
      carregando: false,
      usuario: null,
    };
  }

  try {
    const usuario = JSON.parse(texto);
    return {
      carregando: false,
      usuario: usuario,
    };
  } catch {
    return {
      carregando: false,
      usuario: null,
    };
  }
};

export { entrar, sair, pegarToken, useSessao };