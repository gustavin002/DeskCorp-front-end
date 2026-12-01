export const categorias = [
  { id: 1, nome: "Hardware" },
  { id: 2, nome: "Software" },
  { id: 3, nome: "Rede" },
  { id: 4, nome: "Acesso e senhas" },
];

export const chamados = [
  {
    id: 1,
    titulo: "Impressora do RH não imprime",
    descricao: "Aparece papel preso, mas não tem papel preso.",
    prioridade: "media",
    status: "aberto",
    categoria_id: 1,
    categoria: "Hardware",
    aberto_por: "Marina Souza",
    criado_em: "2026-11-20T09:15:00",
  },
  {
    id: 2,
    titulo: "Sem acesso ao sistema financeiro",
    descricao: "Aparece 'usuário bloqueado' ao entrar desde ontem.",
    prioridade: "alta",
    status: "em andamento",
    categoria_id: 4,
    categoria: "Acesso e senhas",
    aberto_por: "Carlos Lima",
    criado_em: "2026-11-21T14:40:00",
  },
  {
    id: 3,
    titulo: "Wi-Fi cai toda hora na sala 3",
    descricao: "A conexão some por uns 30 segundos a cada 10 minutos.",
    prioridade: "alta",
    status: "aberto",
    categoria_id: 3,
    categoria: "Rede",
    aberto_por: "Paula Reis",
    criado_em: "2026-11-22T08:05:00",
  },
  {
    id: 4,
    titulo: "Instalar o pacote Office no notebook novo",
    descricao: "O notebook do comercial chegou sem o Office instalado.",
    prioridade: "baixa",
    status: "resolvido",
    categoria_id: 2,
    categoria: "Software",
    aberto_por: "Rafael Costa",
    criado_em: "2026-11-18T10:30:00",
  },
  {
    id: 5,
    titulo: "Monitor com tela piscando",
    descricao: "O monitor da recepção pisca quando o brilho passa de 50%.",
    prioridade: "baixa",
    status: "aberto",
    categoria_id: 1,
    categoria: "Hardware",
    aberto_por: "Marina Souza",
    criado_em: "2026-11-23T11:20:00",
  },
  {
    id: 6,
    titulo: "E-mail não sincroniza no celular",
    descricao: "O app de e-mail mostra 'erro de autenticação' desde a troca de senha.",
    prioridade: "media",
    status: "em andamento",
    categoria_id: 4,
    categoria: "Acesso e senhas",
    aberto_por: "Julia Alves",
    criado_em: "2026-11-23T16:45:00",
  },
  {
    id: 7,
    titulo: "VPN não conecta de casa",
    descricao: "A VPN fica em 'conectando' e depois dá tempo esgotado.",
    prioridade: "media",
    status: "resolvido",
    categoria_id: 3,
    categoria: "Rede",
    aberto_por: "Carlos Lima",
    criado_em: "2026-11-19T17:10:00",
  },
];

let proximoChamadoId =
  chamados.length > 0 ? Math.max(...chamados.map((c) => c.id)) + 1 : 1;

let proximoCategoriaId =
  categorias.length > 0 ? Math.max(...categorias.map((c) => c.id)) + 1 : 1;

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

// --- Usuários e sessão (sem arquivo extra) ---

const CHAVE_USUARIOS = "chamados_ti_usuarios";
const CHAVE_SESSAO = "chamados_ti_sessao";
const ouvintesAuth = new Set();

const usuariosIniciais = [
  {
    id: 1,
    nome: "Marina Souza",
    email: "marina@empresa.com",
    senha: "123456",
  },
];

function notificarAuth(usuario) {
  ouvintesAuth.forEach((fn) => fn(usuario));
}

function carregarUsuarios() {
  if (typeof window === "undefined") return [...usuariosIniciais];
  try {
    const salvos = window.localStorage.getItem(CHAVE_USUARIOS);
    if (!salvos) return [...usuariosIniciais];
    const lista = JSON.parse(salvos);
    return Array.isArray(lista) && lista.length > 0
      ? lista
      : [...usuariosIniciais];
  } catch {
    return [...usuariosIniciais];
  }
}

function salvarUsuarios(lista) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(lista));
  } catch {
    // Ignora caso o navegador bloqueie o armazenamento local
  }
}

export function obterUsuarioLogado() {
  if (typeof window === "undefined") return null;
  try {
    const salvo = window.localStorage.getItem(CHAVE_SESSAO);
    return salvo ? JSON.parse(salvo) : null;
  } catch {
    return null;
  }
}

export function assinarMudancaUsuario(callback) {
  ouvintesAuth.add(callback);

  function aoMudarStorage(e) {
    if (e.key === CHAVE_SESSAO) {
      callback(obterUsuarioLogado());
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", aoMudarStorage);
  }

  return () => {
    ouvintesAuth.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", aoMudarStorage);
    }
  };
}

export function cadastrarUsuario({ nome, email, senha }) {
  const lista = carregarUsuarios();
  const emailLimpo = String(email).trim().toLowerCase();

  if (lista.some((u) => u.email.toLowerCase() === emailLimpo)) {
    throw new Error("Já existe uma conta cadastrada com este e-mail.");
  }

  const proximoId =
    lista.length > 0 ? Math.max(...lista.map((u) => u.id)) + 1 : 1;

  const novoUsuario = {
    id: proximoId,
    nome: capitalizarPrimeiraLetra(nome),
    email: emailLimpo,
    senha,
  };

  lista.push(novoUsuario);
  salvarUsuarios(lista);

  return {
    id: novoUsuario.id,
    nome: novoUsuario.nome,
    email: novoUsuario.email,
  };
}

export function entrarUsuario(email, senha) {
  const lista = carregarUsuarios();
  const emailLimpo = String(email).trim().toLowerCase();

  const encontrado = lista.find(
    (u) => u.email.toLowerCase() === emailLimpo && u.senha === senha
  );

  if (!encontrado) {
    throw new Error("E-mail ou senha incorretos.");
  }

  const sessao = {
    id: encontrado.id,
    nome: encontrado.nome,
    email: encontrado.email,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    } catch {
      // Ignora
    }
  }

  notificarAuth(sessao);
  return sessao;
}

export function sairUsuario() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(CHAVE_SESSAO);
    } catch {
      // Ignora
    }
  }

  notificarAuth(null);
}

// --- Chamados ---

export function adicionarChamado(dados) {
  const proximoId = proximoChamadoId++;
  const categoriaId = Number(dados.categoria_id);
  const categoriaObj = categorias.find((c) => c.id === categoriaId);

  const novoChamado = {
    id: proximoId,
    titulo: capitalizarPrimeiraLetra(dados.titulo),
    descricao: capitalizarPrimeiraLetra(dados.descricao),
    prioridade: dados.prioridade,
    status: "aberto",
    categoria_id: categoriaId,
    categoria: categoriaObj ? categoriaObj.nome : "Sem categoria",
    aberto_por: dados.aberto_por || "Usuário logado",
    criado_em: new Date().toISOString(),
  };

  chamados.unshift(novoChamado);
  return novoChamado;
}

export function atualizarChamado(id, dados) {
  const indice = chamados.findIndex((c) => String(c.id) === String(id));
  if (indice === -1) return null;

  const categoriaId = Number(dados.categoria_id);
  const categoriaObj = categorias.find((c) => c.id === categoriaId);

  const atualizado = {
    ...chamados[indice],
    titulo: capitalizarPrimeiraLetra(dados.titulo),
    descricao: capitalizarPrimeiraLetra(dados.descricao),
    prioridade: dados.prioridade,
    status: dados.status,
    categoria_id: categoriaId,
    categoria: categoriaObj ? categoriaObj.nome : chamados[indice].categoria,
  };

  chamados[indice] = atualizado;
  return atualizado;
}

export function excluirChamado(id) {
  const indice = chamados.findIndex((c) => String(c.id) === String(id));
  if (indice === -1) return false;
  chamados.splice(indice, 1);
  return true;
}

// --- Categorias ---

export function adicionarCategoria(nome) {
  const nomeFormatado = capitalizarPrimeiraLetra(nome);
  const proximoId = proximoCategoriaId++;

  const novaCategoria = { id: proximoId, nome: nomeFormatado };
  categorias.push(novaCategoria);
  return novaCategoria;
}

export function atualizarCategoria(id, nome) {
  const nomeFormatado = capitalizarPrimeiraLetra(nome);
  const indice = categorias.findIndex((c) => c.id === Number(id));
  if (indice === -1) return null;

  categorias[indice] = { ...categorias[indice], nome: nomeFormatado };

  chamados.forEach((c) => {
    if (c.categoria_id === Number(id)) {
      c.categoria = nomeFormatado;
    }
  });

  return categorias[indice];
}

export function excluirCategoria(id) {
  const categoriaId = Number(id);
  const emUso = chamados.some((c) => c.categoria_id === categoriaId);

  if (emUso) {
    throw new Error(
      "Não é possível excluir: existem chamados vinculados a esta categoria."
    );
  }

  const indice = categorias.findIndex((c) => c.id === categoriaId);
  if (indice === -1) return false;

  categorias.splice(indice, 1);
  return true;
}