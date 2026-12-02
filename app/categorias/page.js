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
    listarCategorias()
      .then((dados) => setLista(dados))
      .catch((e) =>
        setErro(e.message || "Não foi possível carregar as categorias.")
      )
      .finally(() => setCarregando(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!usuario || salvando) return;

    setErro("");
    setSucesso("");
    setSalvando(true);

    try {
      if (editandoId !== null) {
        const atualizada = await atualizarCategoria(editandoId, { nome });
        setLista((anterior) =>
          anterior.map((cat) => (cat.id === editandoId ? atualizada : cat))
        );
        setSucesso("Categoria atualizada com sucesso.");
        setEditandoId(null);
      } else {
        const nova = await criarCategoria({ nome });
        setLista((anterior) => [...anterior, nova]);
        setSucesso("Categoria criada com sucesso.");
      }

      setNome("");
    } catch (err) {
      setErro(err.message || "Não foi possível salvar a categoria.");
    } finally {
      setSalvando(false);
    }
  }

  function iniciarEdicao(categoria) {
    if (!usuario) return;
    setErro("");
    setSucesso("");
    setEditandoId(categoria.id);
    setNome(categoria.nome);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setNome("");
    setErro("");
  }

  async function handleExcluir(id) {
    if (!usuario) return;
    if (!window.confirm("Excluir esta categoria?")) return;

    setErro("");
    setSucesso("");

    try {
      await excluirCategoria(id);
      setLista((anterior) => anterior.filter((cat) => cat.id !== id));

      if (editandoId === id) {
        cancelarEdicao();
      }

      setSucesso("Categoria removida.");
    } catch (err) {
      setErro(err.message || "Não foi possível excluir a categoria.");
    }
  }

  return (
    <section className={styles.container}>
      <div className={styles.topo}>
        <h1>Categorias</h1>
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </div>

      {!usuario && erro && (
        <p className={styles.alertaErro} role="alert">
          {erro}
        </p>
      )}

      {usuario && (
        <form onSubmit={handleSubmit} className={styles.formulario} noValidate>
          <h2 className={styles.subtitulo}>
            {editandoId !== null ? "Editar categoria" : "Nova categoria"}
          </h2>

          {erro && (
            <p className={styles.alertaErro} role="alert">
              {erro}
            </p>
          )}

          {sucesso && (
            <p className={styles.alertaSucesso} role="status">
              {sucesso}
            </p>
          )}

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
                {salvando
                  ? "Salvando..."
                  : editandoId !== null
                    ? "Salvar"
                    : "Adicionar"}
              </button>

              {editandoId !== null && (
                <button
                  type="button"
                  className="botao secundario"
                  onClick={cancelarEdicao}
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </form>
      )}

      <section aria-label="Lista de categorias">
        {carregando ? (
          <p>Carregando categorias...</p>
        ) : lista.length === 0 ? (
          <p className={styles.vazio}>Nenhuma categoria cadastrada.</p>
        ) : (
          <ul className={styles.lista}>
            {lista.map((cat) => (
              <li key={cat.id} className={styles.item}>
                <span className={styles.nomeItem}>{cat.nome}</span>
                {usuario && (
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
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}