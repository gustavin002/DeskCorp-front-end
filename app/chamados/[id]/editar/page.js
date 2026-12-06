"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSessao } from "@/lib/sessao";
import {
  buscarChamado,
  listarCategorias,
  atualizarChamado,
} from "@/lib/banco";
import FormChamado from "@/components/FormChamado/FormChamado";
import Mensagem from "@/components/Mensagem/Mensagem";

export default function EditarChamado() {
  const { id } = useParams();
  const router = useRouter();
  const { carregando: carregandoSessao, usuario } = useSessao();

  const [chamado, setChamado] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [salvo, setSalvo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setCarregando(true);
    setErro("");
    setSalvo(false);
    setEnviando(false);

    const carregarDados = async () => {
      try {
        const encontrado = await buscarChamado(id);
        const listaCategorias = await listarCategorias();

        setChamado(encontrado);
        setCategorias(listaCategorias);
      } catch (e) {
        if (e.message) {
          setErro(e.message);
        } else {
          setErro("Chamado não encontrado.");
        }
      } finally {
        setCarregando(false);
      }
    };

    carregarDados();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [id]);

  if (carregandoSessao || carregando) {
    return <p>Carregando...</p>;
  }

  if (!usuario) {
    return (
      <section>
        <h1>Editar chamado</h1>
        <Mensagem tipo="erro">
          Você precisa estar logado para editar um chamado.
        </Mensagem>
        <p style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
          <Link href="/login" className="botao">
            Entrar
          </Link>
          <Link href={`/chamados/${id}`} className="botao secundario">
            Voltar
          </Link>
        </p>
      </section>
    );
  }

  if (!chamado) {
    let mensagemErro = "Chamado não encontrado.";
    if (erro) {
      mensagemErro = erro;
    }

    return (
      <>
        <Mensagem tipo="erro">{mensagemErro}</Mensagem>
        <p style={{ marginTop: "1rem" }}>
          <Link href="/" className="botao secundario">
            Voltar para a lista
          </Link>
        </p>
      </>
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
      const atualizado = await atualizarChamado(chamado.id, dados);

      setChamado((anterior) => {
        let dadosAtualizados = {};
        if (atualizado) {
          dadosAtualizados = atualizado;
        }

        return {
          ...anterior,
          ...dados,
          ...dadosAtualizados,
        };
      });

      setSalvo(true);
      timerRef.current = setTimeout(() => {
        setSalvo(false);
        router.push(`/chamados/${chamado.id}`);
        router.refresh();
      }, 1000);
    } catch (e) {
      if (e.message) {
        setErro(e.message);
      } else {
        setErro("Não foi possível salvar as alterações.");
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
        Alterações salvas! Voltando para o chamado...
      </Mensagem>
    );
  }

  let textoBotao = "Salvar alterações";
  if (enviando) {
    textoBotao = "Salvando...";
  }

  return (
    <section>
      <h1>Editar chamado</h1>

      {blocoErro}
      {blocoSalvo}

      <FormChamado
        valoresIniciais={chamado}
        categorias={categorias}
        onSalvar={handleSalvar}
        onAlterar={cancelarRedirecionamento}
        textoBotao={textoBotao}
        mostrarStatus
        desabilitado={enviando}
      />

      <p style={{ marginTop: "1rem" }}>
        <Link href={`/chamados/${chamado.id}`} className="botao secundario">
          Voltar
        </Link>
      </p>
    </section>
  );
}