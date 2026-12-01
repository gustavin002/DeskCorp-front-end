"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Filtro from "../components/Filtro/Filtro";
import ListaChamados from "../components/ListaChamados/ListaChamados";
import {
  chamados,
  categorias,
  statusLista,
  obterUsuarioLogado,
  assinarMudancaUsuario,
} from "../dados/exemplo.js";

export default function Home() {
  const [usuario, setUsuario] = useState(null);
  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setUsuario(obterUsuarioLogado());
    return assinarMudancaUsuario(setUsuario);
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

      <Filtro
        categorias={categorias}
        statusLista={statusLista}
        categoria={categoria}
        setCategoria={setCategoria}
        status={status}
        setStatus={setStatus}
      />

      <ListaChamados chamados={filtrados} />
    </section>
  );
}