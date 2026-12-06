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
  const [chaveForm, setChaveForm] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    const carregarCategorias = async () => {
      try {
        const lista = await listarCategorias();
        setCategorias(lista);
      } catch (e) {
        if (e.message) {
          setErro(e.message);
        } else {
          setErro("Erro ao carregar categorias.");
        }
      }
    };

    carregarCategorias();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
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

  const cancelarRedirecionamento = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (salvo) {
      setSalvo(false);
    }
  };

  const handleSalvar = async (dados) => {
    if (enviando) {
      return;
    }

    cancelarRedirecionamento();
    setErro("");
    setEnviando(true);

    try {
      await criarChamado(dados);
      setSalvo(true);
      setChaveForm((anterior) => {
        return anterior + 1;
      });
      timerRef.current = setTimeout(() => {
        setSalvo(false);
        router.push("/");
        router.refresh();
      }, 1000);
    } catch (e) {
      if (e.message) {
        setErro(e.message);
      } else {
        setErro("Não foi possível cadastrar o chamado.");
      }
    } finally {
      setEnviando(false);
    }
  };

  let blocoErro = null;
  if (erro) {
    blocoErro = <Mensagem tipo="erro">{erro}</Mensagem>;
  }

  let blocoSalvo = null;
  if (salvo) {
    blocoSalvo = (
      <Mensagem tipo="sucesso">
        Chamado cadastrado! Voltando para a lista...
      </Mensagem>
    );
  }

  let textoBotao = "Cadastrar chamado";
  if (enviando) {
    textoBotao = "Cadastrando...";
  }

  let conteudoFormulario = <p>Carregando categorias...</p>;
  if (categorias) {
    conteudoFormulario = (
      <FormChamado
        key={chaveForm}
        categorias={categorias}
        onSalvar={handleSalvar}
        onAlterar={cancelarRedirecionamento}
        textoBotao={textoBotao}
        desabilitado={enviando}
      />
    );
  }

  return (
    <section>
      <h1>Novo chamado</h1>

      {blocoErro}
      {blocoSalvo}
      {conteudoFormulario}

      <p style={{ marginTop: "1rem" }}>
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </p>
    </section>
  );
}