"use client";

import { capitalizarPrimeiraLetra } from "@/dados/exemplo";
import { requisicao } from "./api";

const statusParaApi = (status) => {
  if (status === "em andamento") {
    return "em_andamento";
  }
  return status;
};

const statusParaFront = (status) => {
  if (status === "em_andamento") {
    return "em andamento";
  }
  return status;
};

const normalizarChamado = (chamado) => {
  let descricao = "";
  if (chamado.descricao !== null && chamado.descricao !== undefined) {
    descricao = chamado.descricao;
  }

  let categoriaId = null;
  if (chamado.categoriaId !== null && chamado.categoriaId !== undefined) {
    categoriaId = chamado.categoriaId;
  } else if (
    chamado.categoria &&
    chamado.categoria.id !== null &&
    chamado.categoria.id !== undefined
  ) {
    categoriaId = chamado.categoria.id;
  }

  let categoria = "Sem categoria";
  if (typeof chamado.categoria === "string") {
    categoria = chamado.categoria;
  } else if (
    chamado.categoria &&
    chamado.categoria.nome !== null &&
    chamado.categoria.nome !== undefined
  ) {
    categoria = chamado.categoria.nome;
  }

  let abertoPor = "Não informado";
  if (
    chamado.usuario &&
    chamado.usuario.nome !== null &&
    chamado.usuario.nome !== undefined
  ) {
    abertoPor = chamado.usuario.nome;
  } else if (chamado.abertoPor !== null && chamado.abertoPor !== undefined) {
    abertoPor = chamado.abertoPor;
  } else if (chamado.aberto_por !== null && chamado.aberto_por !== undefined) {
    abertoPor = chamado.aberto_por;
  }

  let criadoEm = chamado.criado_em;
  if (chamado.criadoEm !== null && chamado.criadoEm !== undefined) {
    criadoEm = chamado.criadoEm;
  }

  return {
    id: chamado.id,
    titulo: chamado.titulo,
    descricao: descricao,
    prioridade: chamado.prioridade,
    status: statusParaFront(chamado.status),
    categoria_id: categoriaId,
    categoria: categoria,
    aberto_por: abertoPor,
    criado_em: criadoEm,
  };
};

export async function listarCategorias() {
  return requisicao("/api/categorias");
}

export async function criarCategoria({ nome }) {
  return requisicao("/api/categorias", {
    metodo: "POST",
    autenticado: true,
    corpo: { nome: capitalizarPrimeiraLetra(nome) },
  });
}

export async function atualizarCategoria(id, { nome }) {
  return requisicao(`/api/categorias/${id}`, {
    metodo: "PUT",
    autenticado: true,
    corpo: { nome: capitalizarPrimeiraLetra(nome) },
  });
}

export async function excluirCategoria(id) {
  await requisicao(`/api/categorias/${id}`, {
    metodo: "DELETE",
    autenticado: true,
  });
  return { ok: true };
}

export async function listarChamados() {
  const lista = await requisicao("/api/chamados");
  return lista.map((item) => {
    return normalizarChamado(item);
  });
}

export async function buscarChamado(id) {
  const chamado = await requisicao(`/api/chamados/${id}`);
  return normalizarChamado(chamado);
}

export async function criarChamado(dados) {
  let statusInicial = "aberto";
  if (dados.status) {
    statusInicial = dados.status;
  }

  const novo = await requisicao("/api/chamados", {
    metodo: "POST",
    autenticado: true,
    corpo: {
      titulo: capitalizarPrimeiraLetra(dados.titulo),
      descricao: capitalizarPrimeiraLetra(dados.descricao),
      prioridade: dados.prioridade,
      status: statusParaApi(statusInicial),
      categoriaId: Number(dados.categoria_id),
    },
  });

  return normalizarChamado(novo);
}

export async function atualizarChamado(id, dados) {
  const atualizado = await requisicao(`/api/chamados/${id}`, {
    metodo: "PUT",
    autenticado: true,
    corpo: {
      titulo: capitalizarPrimeiraLetra(dados.titulo),
      descricao: capitalizarPrimeiraLetra(dados.descricao),
      prioridade: dados.prioridade,
      status: statusParaApi(dados.status),
      categoriaId: Number(dados.categoria_id),
    },
  });

  return normalizarChamado(atualizado);
}

export async function excluirChamado(id) {
  await requisicao(`/api/chamados/${id}`, {
    metodo: "DELETE",
    autenticado: true,
  });
  return { ok: true };
}

export async function cadastrarUsuario({ nome, email, senha }) {
  return requisicao("/api/auth/cadastro", {
    metodo: "POST",
    corpo: {
      nome: capitalizarPrimeiraLetra(nome),
      email: email.trim().toLowerCase(),
      senha: senha,
    },
  });
}

export async function fazerLogin({ email, senha }) {
  const dados = await requisicao("/api/auth/login", {
    metodo: "POST",
    corpo: {
      email: email.trim().toLowerCase(),
      senha: senha,
    },
  });

  let nome = "";
  if (
    dados.usuario &&
    dados.usuario.nome !== null &&
    dados.usuario.nome !== undefined
  ) {
    nome = dados.usuario.nome;
  }

  return {
    token: dados.token,
    nome: nome,
    usuario: dados.usuario,
  };
}