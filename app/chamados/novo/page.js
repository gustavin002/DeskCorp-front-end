"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSessao } from "@/lib/sessao";
import { listarCategorias, criarChamado } from "@/lib/banco";
import FormChamado from "@/components/FormChamado/FormChamado";
import Mensagem from "@/components/Mensagem/Mensagem";

export default function NovoChamado() {
  const router = useRouter();
  const { carregando: carregandoSessao, usuario } = useSessao();

  const [categorias, setCategorias] = useState(null);
  const [erro, setErro] = useState("");
  const [salvo, setSalvo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    listarCategorias()
      .then((lista) => setCategorias(lista))
      .catch((e) => setErro(e.message || "Erro ao carregar categorias."));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (carregandoSessao) {
    return <p>Carregando...</p>;
  }

  if (!usuario) {
    return (
      <section>
        <h1>Novo chamado</h1>
        <Mensagem tipo="erro">
          Você precisa estar logado para cadastrar um chamado.
        </Mensagem>
        <p style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
          <Link href="/login" className="botao">
            Entrar
          </Link>
          <Link href="/" className="botao secundario">
            Voltar
          </Link>
        </p>
      </section>
    );
  }

  async function handleSalvar(dados) {
    if (enviando || salvo) return;

    setErro("");
    setEnviando(true);

    try {
      await criarChamado(dados);
      setSalvo(true);
      timerRef.current = setTimeout(() => router.push("/"), 1000);
    } catch (e) {
      setErro(e.message || "Não foi possível cadastrar o chamado.");
      setEnviando(false);
    }
  }

  return (
    <section>
      <h1>Novo chamado</h1>

      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
      {salvo && (
        <Mensagem tipo="sucesso">
          Chamado cadastrado! Voltando para a lista...
        </Mensagem>
      )}

      {categorias ? (
        <FormChamado
          categorias={categorias}
          onSalvar={handleSalvar}
          textoBotao={enviando ? "Cadastrando..." : "Cadastrar chamado"}
          desabilitado={enviando || salvo}
        />
      ) : (
        <p>Carregando categorias...</p>
      )}

      <p style={{ marginTop: "1rem" }}>
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </p>
    </section>
  );
}