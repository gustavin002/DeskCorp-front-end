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
    Promise.all([listarChamados(), listarCategorias()])
      .then(([listaChamados, listaCategorias]) => {
        setChamados(listaChamados);
        setCategorias(listaCategorias);
      })
      .catch((e) => setErro(e.message || "Não foi possível carregar os chamados."))
      .finally(() => setCarregando(false));
  }, []);

  const filtrados = chamados.filter((c) => {
    const okCategoria = !categoria || String(c.categoria_id) === String(categoria);
    const okStatus = !status || c.status === status;
    return okCategoria && okStatus;
  });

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
        {usuario && (
          <Link href="/chamados/novo" className="botao">
            Novo chamado
          </Link>
        )}
      </div>

      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}

      {carregando ? (
        <p>Carregando chamados...</p>
      ) : (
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
      )}
    </section>
  );
}