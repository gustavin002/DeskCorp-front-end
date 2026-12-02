"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSessao } from "@/lib/sessao";
import { buscarChamado, excluirChamado } from "@/lib/banco";
import Mensagem from "@/components/Mensagem/Mensagem";
import {
  formatarData,
  rotulosPrioridade,
  capitalizarPrimeiraLetra,
} from "@/dados/exemplo";

export default function DetalheChamado() {
  const { id } = useParams();
  const router = useRouter();
  const { usuario } = useSessao();

  const [chamado, setChamado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [excluido, setExcluido] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    buscarChamado(id)
      .then((encontrado) => setChamado(encontrado))
      .catch((e) => setErro(e.message || "Chamado não encontrado."))
      .finally(() => setCarregando(false));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [id]);

  if (carregando) {
    return <p>Carregando chamado...</p>;
  }

  if (excluido) {
    return (
      <Mensagem tipo="sucesso">
        Chamado excluído! Voltando para a lista...
      </Mensagem>
    );
  }

  if (erro || !chamado) {
    return (
      <>
        <Mensagem tipo="erro">{erro || "Chamado não encontrado."}</Mensagem>
        <p style={{ marginTop: "1rem" }}>
          <Link href="/" className="botao secundario">
            Voltar para a lista
          </Link>
        </p>
      </>
    );
  }

  async function handleExcluir() {
    if (!usuario || excluindo) return;
    if (!window.confirm("Excluir este chamado?")) return;

    setExcluindo(true);
    try {
      await excluirChamado(chamado.id);
      setExcluido(true);
      timerRef.current = setTimeout(() => router.push("/"), 1000);
    } catch (e) {
      setErro(e.message || "Não foi possível excluir o chamado.");
      setExcluindo(false);
    }
  }

  const prioridadeTexto =
    rotulosPrioridade[chamado.prioridade] || chamado.prioridade;

  return (
    <article>
      <h1 style={{ overflowWrap: "anywhere" }}>{chamado.titulo}</h1>
      <p
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.4rem",
          marginBottom: "1rem",
        }}
      >
        <span className={`etiqueta ${chamado.prioridade}`}>
          Prioridade {prioridadeTexto}
        </span>
        <span className="etiqueta status">
          {capitalizarPrimeiraLetra(chamado.status)}
        </span>
        <span className="etiqueta status">{chamado.categoria}</span>
      </p>
      <p style={{ marginBottom: "1rem", maxWidth: "65ch" }}>
        {chamado.descricao}
      </p>
      <p style={{ color: "var(--suave)", marginBottom: "1.5rem" }}>
        Aberto por {chamado.aberto_por} em {formatarData(chamado.criado_em)}
      </p>
      <p style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {usuario && (
          <>
            <Link href={`/chamados/${chamado.id}/editar`} className="botao">
              Editar
            </Link>
            <button
              type="button"
              className="botao perigo"
              onClick={handleExcluir}
              disabled={excluindo}
            >
              {excluindo ? "Excluindo..." : "Excluir"}
            </button>
          </>
        )}
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </p>
    </article>
  );
}