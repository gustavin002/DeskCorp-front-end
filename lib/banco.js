"use client";

import { capitalizarPrimeiraLetra } from "@/dados/exemplo";
import { requisicao } from "./api";

// --- Adaptadores entre o formato da API (Prisma) e o formato do Front-End ---

function statusParaApi(status) {
  if (status === "em andamento") return "em_andamento";
  return status;
}

function statusParaFront(status) {
  if (status === "em_andamento") return "em andamento";
  return status;
}

function normalizarChamado(c) {
  return {
    id: c.id,
    titulo: c.titulo,
    descricao: c.descricao ?? "",
    prioridade: c.prioridade,
    status: statusParaFront(c.status),
    categoria_id: c.categoriaId ?? c.categoria?.id ?? null,
    categoria:
      typeof c.categoria === "string"
        ? c.categoria
        : c.categoria?.nome ?? "Sem categoria",
    aberto_por: c.abertoPor ?? c.aberto_por ?? "Não informado",
    criado_em: c.criadoEm ?? c.criado_em,
  };
}

// ---------- Categorias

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

// ---------- Chamados

export async function listarChamados() {
  const lista = await requisicao("/api/chamados");
  return lista.map(normalizarChamado);
}

export async function buscarChamado(id) {
  const chamado = await requisicao(`/api/chamados/${id}`);
  return normalizarChamado(chamado);
}

export async function criarChamado(dados) {
  const novo = await requisicao("/api/chamados", {
    metodo: "POST",
    autenticado: true,
    corpo: {
      titulo: capitalizarPrimeiraLetra(dados.titulo),
      descricao: capitalizarPrimeiraLetra(dados.descricao),
      prioridade: dados.prioridade,
      status: statusParaApi(dados.status || "aberto"),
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

// ---------- Usuários e Login

export async function cadastrarUsuario({ nome, email, senha }) {
  return requisicao("/api/auth/cadastro", {
    metodo: "POST",
    corpo: {
      nome: capitalizarPrimeiraLetra(nome),
      email: email.trim().toLowerCase(),
      senha,
    },
  });
}

export async function fazerLogin({ email, senha }) {
  const dados = await requisicao("/api/auth/login", {
    metodo: "POST",
    corpo: {
      email: email.trim().toLowerCase(),
      senha,
    },
  });

  return {
    token: dados.token,
    nome: dados.usuario?.nome ?? "",
    usuario: dados.usuario,
  };
}