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
    const carregarChamado = async () => {
      try {
        const encontrado = await buscarChamado(id);
        setChamado(encontrado);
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

    carregarChamado();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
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

  const handleExcluir = async () => {
    if (!usuario || excluindo) {
      return;
    }

    const confirmou = window.confirm("Excluir este chamado?");
    if (!confirmou) {
      return;
    }

    setExcluindo(true);

    try {
      await excluirChamado(chamado.id);
      setExcluido(true);
      timerRef.current = setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 1000);
    } catch (e) {
      if (e.message) {
        setErro(e.message);
      } else {
        setErro("Não foi possível excluir o chamado.");
      }
      setExcluindo(false);
    }
  };

  let prioridadeTexto = chamado.prioridade;
  if (rotulosPrioridade[chamado.prioridade]) {
    prioridadeTexto = rotulosPrioridade[chamado.prioridade];
  }

  let acoesUsuario = null;
  if (usuario) {
    let textoBotaoExcluir = "Excluir";
    if (excluindo) {
      textoBotaoExcluir = "Excluindo...";
    }

    acoesUsuario = (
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
          {textoBotaoExcluir}
        </button>
      </>
    );
  }

  return (
    <article className="card-detalhe">
      <h1>{chamado.titulo}</h1>

      <div className="card-detalhe-etiquetas">
        <span className={`etiqueta ${chamado.prioridade}`}>
          Prioridade {prioridadeTexto}
        </span>
        <span className="etiqueta status">
          {capitalizarPrimeiraLetra(chamado.status)}
        </span>
        <span className="etiqueta status">{chamado.categoria}</span>
      </div>

      <p className="card-detalhe-descricao">{chamado.descricao}</p>

      <p className="card-detalhe-meta">
        Aberto por {chamado.aberto_por} em {formatarData(chamado.criado_em)}
      </p>

      <div className="card-detalhe-acoes">
        {acoesUsuario}
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </div>
    </article>
  );
}