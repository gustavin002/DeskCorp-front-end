"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSessao } from "@/lib/sessao";
import { listarChamados, listarCategorias } from "@/lib/banco";
import Filtro from "@/components/Filtro/Filtro";
import ListaChamados from "@/components/ListaChamados/ListaChamados";
import Mensagem from "@/components/Mensagem/Mensagem";
import { statusLista } from "@/dados/exemplo";

export default function Home() {
  const { usuario } = useSessao();
  const [chamados, setChamados] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const listaChamados = await listarChamados();
        const listaCategorias = await listarCategorias();

        setChamados(listaChamados);
        setCategorias(listaCategorias);
      } catch (e) {
        if (e.message) {
          setErro(e.message);
        } else {
          setErro("Não foi possível carregar os chamados.");
        }
      } finally {
        setCarregando(false);
      }
    };

    carregarDados();
  }, []);

  const filtrados = chamados.filter((chamado) => {
    if (categoria) {
      if (String(chamado.categoria_id) !== String(categoria)) {
        return false;
      }
    }

    if (status) {
      if (chamado.status !== status) {
        return false;
      }
    }

    return true;
  });

  let botaoNovo = null;
  if (usuario) {
    botaoNovo = (
      <Link href="/chamados/novo" className="botao">
        Novo chamado
      </Link>
    );
  }

  let blocoErro = null;
  if (erro) {
    blocoErro = <Mensagem tipo="erro">{erro}</Mensagem>;
  }

  let conteudo = null;
  if (carregando) {
    conteudo = <p>Carregando chamados...</p>;
  } else {
    conteudo = (
      <>
        <Filtro
          categorias={categorias}
          statusLista={statusLista}
          categoria={categoria}
          setCategoria={setCategoria}
          status={status}
          setStatus={setStatus}
        />
        <ListaChamados chamados={filtrados} />
      </>
    );
  }

  return (
    <section>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <h1>Chamados</h1>
        {botaoNovo}
      </div>

      {blocoErro}
      {conteudo}
    </section>
  );
}