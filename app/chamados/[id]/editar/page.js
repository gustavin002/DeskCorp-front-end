"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import FormChamado from "../../../../components/FormChamado/FormChamado";
import Mensagem from "../../../../components/Mensagem/Mensagem";
import {
  chamados,
  categorias,
  atualizarChamado,
  obterUsuarioLogado,
  assinarMudancaUsuario,
} from "../../../../dados/exemplo.js";

export default function EditarChamado() {
  const { id } = useParams();
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvo, setSalvo] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    setUsuario(obterUsuarioLogado());
    setCarregando(false);
    setSalvo(false);

    const cancelar = assinarMudancaUsuario(setUsuario);

    return () => {
      cancelar();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setSalvo(false);
      setFormKey((k) => k + 1);
    };
  }, [id]);

  if (carregando) {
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

  const chamado = chamados.find((c) => String(c.id) === String(id));

  if (!chamado) {
    return (
      <>
        <Mensagem tipo="erro">Chamado não encontrado.</Mensagem>
        <p style={{ marginTop: "1rem" }}>
          <Link href="/" className="botao secundario">
            Voltar para a lista
          </Link>
        </p>
      </>
    );
  }

  function handleSalvar(dados) {
    if (salvo) return;

    atualizarChamado(chamado.id, dados);
    setSalvo(true);
    timerRef.current = setTimeout(
      () => router.push(`/chamados/${chamado.id}`),
      1200
    );
  }

  return (
    <section>
      <h1>Editar chamado</h1>

      {salvo && (
        <Mensagem tipo="sucesso">
          Alterações salvas! Voltando para o chamado...
        </Mensagem>
      )}

      <FormChamado
        key={`${chamado.id}-${formKey}`}
        valoresIniciais={chamado}
        categorias={categorias}
        onSalvar={handleSalvar}
        textoBotao="Salvar alterações"
        mostrarStatus
        desabilitado={salvo}
      />

      <p style={{ marginTop: "1rem" }}>
        <Link href={`/chamados/${chamado.id}`} className="botao secundario">
          Voltar
        </Link>
      </p>
    </section>
  );
}