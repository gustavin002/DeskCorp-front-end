"use client";

import {
  categorias as categoriasIniciais,
  chamados as chamadosIniciais,
  prioridades,
  statusLista,
  capitalizarPrimeiraLetra,
  emailValido,
} from "@/dados/exemplo";
import { pegarToken } from "@/lib/sessao";

const CHAVES = {
  categorias: "banco-categorias",
  chamados: "banco-chamados",
  usuarios: "banco-usuarios",
};

const usuariosIniciais = [
  {
    id: 1,
    nome: "Marina Souza",
    email: "marina@empresa.com",
    senha: "123456",
    token: null,
  },
];

function ler(chave, inicial) {
  try {
    const texto = localStorage.getItem(chave);
    return texto ? JSON.parse(texto) : inicial;
  } catch {
    return inicial;
  }
}

function gravar(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

function erro(status, mensagem) {
  const e = new Error(mensagem);
  e.status = status;
  return e;
}

const esperar = (ms = 300) =>
  new Promise((resolver) => setTimeout(resolver, ms));

function usuarioLogado() {
  const token = pegarToken();
  const usuario = ler(CHAVES.usuarios, usuariosIniciais).find(
    (u) => u.token && u.token === token
  );
  if (!usuario) throw erro(401, "Faça login para continuar.");
  return usuario;
}

// ---------- Categorias

export async function listarCategorias() {
  await esperar();
  return ler(CHAVES.categorias, categoriasIniciais);
}

export async function criarCategoria({ nome }) {
  await esperar();
  usuarioLogado();

  const nomeFormatado = capitalizarPrimeiraLetra(nome);
  if (!nomeFormatado) {
    throw erro(400, "Informe o nome da categoria.");
  }

  const categorias = ler(CHAVES.categorias, categoriasIniciais);
  const jaExiste = categorias.some(
    (c) => c.nome.toLowerCase() === nomeFormatado.toLowerCase()
  );
  if (jaExiste) {
    throw erro(409, "Já existe uma categoria com esse nome.");
  }

  const nova = { id: Date.now(), nome: nomeFormatado };
  gravar(CHAVES.categorias, [...categorias, nova]);
  return nova;
}

export async function atualizarCategoria(id, { nome }) {
  await esperar();
  usuarioLogado();

  const nomeFormatado = capitalizarPrimeiraLetra(nome);
  if (!nomeFormatado) {
    throw erro(400, "Informe o nome da categoria.");
  }

  const categorias = ler(CHAVES.categorias, categoriasIniciais);
  const indice = categorias.findIndex((c) => c.id === Number(id));
  if (indice === -1) {
    throw erro(404, "Categoria não encontrada.");
  }

  const jaExiste = categorias.some(
    (c) =>
      c.nome.toLowerCase() === nomeFormatado.toLowerCase() &&
      c.id !== Number(id)
  );
  if (jaExiste) {
    throw erro(409, "Já existe uma categoria com esse nome.");
  }

  const atualizada = { ...categorias[indice], nome: nomeFormatado };
  const novasCategorias = categorias.map((c) =>
    c.id === Number(id) ? atualizada : c
  );
  gravar(CHAVES.categorias, novasCategorias);

  const chamados = ler(CHAVES.chamados, chamadosIniciais);
  const chamadosAtualizados = chamados.map((ch) =>
    ch.categoria_id === Number(id) ? { ...ch, categoria: nomeFormatado } : ch
  );
  gravar(CHAVES.chamados, chamadosAtualizados);

  return atualizada;
}

export async function excluirCategoria(id) {
  await esperar();
  usuarioLogado();

  const categoriaId = Number(id);
  const categorias = ler(CHAVES.categorias, categoriasIniciais);
  const existe = categorias.some((c) => c.id === categoriaId);
  if (!existe) {
    throw erro(404, "Categoria não encontrada.");
  }

  const chamados = ler(CHAVES.chamados, chamadosIniciais);
  const emUso = chamados.some((c) => c.categoria_id === categoriaId);
  if (emUso) {
    throw erro(
      400,
      "Não é possível excluir: existem chamados vinculados a esta categoria."
    );
  }

  gravar(
    CHAVES.categorias,
    categorias.filter((c) => c.id !== categoriaId)
  );
  return { ok: true };
}

// ---------- Chamados

export async function listarChamados() {
  await esperar();
  return ler(CHAVES.chamados, chamadosIniciais);
}

export async function buscarChamado(id) {
  await esperar();
  const chamado = ler(CHAVES.chamados, chamadosIniciais).find(
    (c) => c.id === Number(id)
  );
  if (!chamado) throw erro(404, "Chamado não encontrado.");
  return chamado;
}

export async function criarChamado(dados) {
  await esperar();
  const usuario = usuarioLogado();

  const titulo = capitalizarPrimeiraLetra(dados.titulo);
  const descricao = capitalizarPrimeiraLetra(dados.descricao);

  if (titulo.length < 5 || titulo.length > 100) {
    throw erro(400, "O título precisa ter de 5 a 100 caracteres.");
  }
  if (descricao.length < 5 || descricao.length > 100) {
    throw erro(400, "A descrição precisa ter de 5 a 100 caracteres.");
  }
  if (!prioridades.includes(dados.prioridade)) {
    throw erro(400, "Prioridade inválida.");
  }

  const categorias = ler(CHAVES.categorias, categoriasIniciais);
  const categoriaObj = categorias.find(
    (c) => c.id === Number(dados.categoria_id)
  );
  if (!categoriaObj) {
    throw erro(400, "Escolha uma categoria válida.");
  }

  const chamados = ler(CHAVES.chamados, chamadosIniciais);
  const novo = {
    id: Date.now(),
    titulo,
    descricao,
    prioridade: dados.prioridade,
    status: "aberto",
    categoria_id: categoriaObj.id,
    categoria: categoriaObj.nome,
    aberto_por: usuario.nome,
    criado_em: new Date().toISOString(),
  };

  gravar(CHAVES.chamados, [novo, ...chamados]);
  return novo;
}

export async function atualizarChamado(id, dados) {
  await esperar();
  usuarioLogado();

  const titulo = capitalizarPrimeiraLetra(dados.titulo);
  const descricao = capitalizarPrimeiraLetra(dados.descricao);

  if (titulo.length < 5 || titulo.length > 100) {
    throw erro(400, "O título precisa ter de 5 a 100 caracteres.");
  }
  if (descricao.length < 5 || descricao.length > 100) {
    throw erro(400, "A descrição precisa ter de 5 a 100 caracteres.");
  }
  if (!prioridades.includes(dados.prioridade)) {
    throw erro(400, "Prioridade inválida.");
  }
  if (!statusLista.includes(dados.status)) {
    throw erro(400, "Status inválido.");
  }

  const chamados = ler(CHAVES.chamados, chamadosIniciais);
  const atual = chamados.find((c) => c.id === Number(id));
  if (!atual) {
    throw erro(404, "Chamado não encontrado.");
  }

  const categorias = ler(CHAVES.categorias, categoriasIniciais);
  const categoriaObj = categorias.find(
    (c) => c.id === Number(dados.categoria_id)
  );
  if (!categoriaObj) {
    throw erro(400, "Escolha uma categoria válida.");
  }

  const atualizado = {
    ...atual,
    titulo,
    descricao,
    prioridade: dados.prioridade,
    status: dados.status,
    categoria_id: categoriaObj.id,
    categoria: categoriaObj.nome,
  };

  gravar(
    CHAVES.chamados,
    chamados.map((c) => (c.id === Number(id) ? atualizado : c))
  );
  return atualizado;
}

export async function excluirChamado(id) {
  await esperar();
  usuarioLogado();

  const chamados = ler(CHAVES.chamados, chamadosIniciais);
  const existe = chamados.some((c) => c.id === Number(id));
  if (!existe) {
    throw erro(404, "Chamado não encontrado.");
  }

  gravar(
    CHAVES.chamados,
    chamados.filter((c) => c.id !== Number(id))
  );
  return { ok: true };
}

// ---------- Usuários e Login

export async function cadastrarUsuario({ nome, email, senha }) {
  await esperar();

  const nomeFormatado = capitalizarPrimeiraLetra(nome);
  if (!nomeFormatado || !email || !email.trim() || !senha) {
    throw erro(400, "Preencha todos os campos obrigatórios.");
  }
  if (!emailValido(email)) {
    throw erro(
      400,
      "Informe um e-mail válido (com caracteres antes e depois do @)."
    );
  }
  if (senha.length < 6) {
    throw erro(400, "A senha deve ter pelo menos 6 caracteres.");
  }

  const usuarios = ler(CHAVES.usuarios, usuariosIniciais);
  const emailLimpo = email.trim().toLowerCase();

  const jaExiste = usuarios.some((u) => u.email.toLowerCase() === emailLimpo);
  if (jaExiste) {
    throw erro(409, "Este e-mail já está cadastrado.");
  }

  const novo = {
    id: Date.now(),
    nome: nomeFormatado,
    email: emailLimpo,
    senha,
    token: null,
  };

  gravar(CHAVES.usuarios, [...usuarios, novo]);
  return { id: novo.id, nome: novo.nome, email: novo.email };
}

export async function fazerLogin({ email, senha }) {
  await esperar();

  if (!email || !email.trim() || !senha) {
    throw erro(400, "Preencha o e-mail e a senha.");
  }
  if (!emailValido(email)) {
    throw erro(
      400,
      "Informe um e-mail válido (com caracteres antes e depois do @)."
    );
  }

  const usuarios = ler(CHAVES.usuarios, usuariosIniciais);
  const emailLimpo = email.trim().toLowerCase();

  const indice = usuarios.findIndex(
    (u) => u.email.toLowerCase() === emailLimpo && u.senha === senha
  );
  if (indice === -1) {
    throw erro(401, "E-mail ou senha inválidos.");
  }

  const token = `token-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const usuariosAtualizados = usuarios.map((u, i) =>
    i === indice ? { ...u, token } : u
  );

  gravar(CHAVES.usuarios, usuariosAtualizados);
  return { token, nome: usuarios[indice].nome };
}