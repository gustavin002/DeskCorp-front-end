"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSessao } from "@/lib/sessao";
import {
  listarCategorias,
  criarCategoria,
  atualizarCategoria,
  excluirCategoria,
} from "@/lib/banco";
import styles from "./page.module.css";

export default function Categorias() {
  const { usuario } = useSessao();
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [nome, setNome] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const carregarCategorias = async () => {
      try {
        const dados = await listarCategorias();
        setLista(dados);
      } catch (e) {
        if (e.message) {
          setErro(e.message);
        } else {
          setErro("Não foi possível carregar as categorias.");
        }
      } finally {
        setCarregando(false);
      }
    };

    carregarCategorias();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!usuario || salvando) {
      return;
    }

    setErro("");
    setSucesso("");
    setSalvando(true);

    try {
      if (editandoId !== null) {
        const atualizada = await atualizarCategoria(editandoId, { nome });

        setLista((anterior) => {
          const novaLista = anterior.map((cat) => {
            if (cat.id === editandoId) {
              return atualizada;
            }
            return cat;
          });
          return novaLista;
        });

        setSucesso("Categoria atualizada com sucesso.");
        setEditandoId(null);
      } else {
        const nova = await criarCategoria({ nome });

        setLista((anterior) => {
          const novaLista = [...anterior, nova];
          return novaLista;
        });

        setSucesso("Categoria criada com sucesso.");
      }

      setNome("");
    } catch (err) {
      if (err.message) {
        setErro(err.message);
      } else {
        setErro("Não foi possível salvar a categoria.");
      }
    } finally {
      setSalvando(false);
    }
  };

  const iniciarEdicao = (categoria) => {
    if (!usuario) {
      return;
    }

    setErro("");
    setSucesso("");
    setEditandoId(categoria.id);
    setNome(categoria.nome);
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setNome("");
    setErro("");
  };

  const handleExcluir = async (id) => {
    if (!usuario) {
      return;
    }

    const confirmou = window.confirm("Excluir esta categoria?");
    if (!confirmou) {
      return;
    }

    setErro("");
    setSucesso("");

    try {
      await excluirCategoria(id);

      setLista((anterior) => {
        const novaLista = anterior.filter((cat) => {
          return cat.id !== id;
        });
        return novaLista;
      });

      if (editandoId === id) {
        cancelarEdicao();
      }

      setSucesso("Categoria removida.");
    } catch (err) {
      if (err.message) {
        setErro(err.message);
      } else {
        setErro("Não foi possível excluir a categoria.");
      }
    }
  };

  let alertaErroDeslogado = null;
  if (!usuario && erro) {
    alertaErroDeslogado = (
      <p className={styles.alertaErro} role="alert">
        {erro}
      </p>
    );
  }

  let formulario = null;
  if (usuario) {
    let tituloFormulario = "Nova categoria";
    if (editandoId !== null) {
      tituloFormulario = "Editar categoria";
    }

    let blocoErroForm = null;
    if (erro) {
      blocoErroForm = (
        <p className={styles.alertaErro} role="alert">
          {erro}
        </p>
      );
    }

    let blocoSucessoForm = null;
    if (sucesso) {
      blocoSucessoForm = (
        <p className={styles.alertaSucesso} role="status">
          {sucesso}
        </p>
      );
    }

    let textoBotaoSalvar = "Adicionar";
    if (salvando) {
      textoBotaoSalvar = "Salvando...";
    } else if (editandoId !== null) {
      textoBotaoSalvar = "Salvar";
    }

    let botaoCancelar = null;
    if (editandoId !== null) {
      botaoCancelar = (
        <button
          type="button"
          className="botao secundario"
          onClick={cancelarEdicao}
        >
          Cancelar
        </button>
      );
    }

    formulario = (
      <form onSubmit={handleSubmit} className={styles.formulario} noValidate>
        <h2 className={styles.subtitulo}>{tituloFormulario}</h2>

        {blocoErroForm}
        {blocoSucessoForm}

        <div className={styles.linhaForm}>
          <div className={styles.campo}>
            <label htmlFor="nome-categoria">Nome da categoria</label>
            <input
              id="nome-categoria"
              name="nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Rede, Hardware, Software..."
              required
            />
          </div>

          <div className={styles.acoesForm}>
            <button type="submit" className="botao" disabled={salvando}>
              {textoBotaoSalvar}
            </button>

            {botaoCancelar}
          </div>
        </div>
      </form>
    );
  }

  let conteudoLista = null;
  if (carregando) {
    conteudoLista = <p>Carregando categorias...</p>;
  } else if (lista.length === 0) {
    conteudoLista = <p className={styles.vazio}>Nenhuma categoria cadastrada.</p>;
  } else {
    conteudoLista = (
      <ul className={styles.lista}>
        {lista.map((cat) => {
          let acoesItem = null;
          if (usuario) {
            acoesItem = (
              <div className={styles.acoesItem}>
                <button
                  type="button"
                  className={`botao secundario ${styles.botaoCompacto}`}
                  onClick={() => iniciarEdicao(cat)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className={`botao perigo ${styles.botaoCompacto}`}
                  onClick={() => handleExcluir(cat.id)}
                >
                  Excluir
                </button>
              </div>
            );
          }

          return (
            <li key={cat.id} className={styles.item}>
              <span className={styles.nomeItem}>{cat.nome}</span>
              {acoesItem}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section className={styles.container}>
      <div className={styles.topo}>
        <h1>Categorias</h1>
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </div>

      {alertaErroDeslogado}
      {formulario}

      <section aria-label="Lista de categorias">{conteudoLista}</section>
    </section>
  );
}