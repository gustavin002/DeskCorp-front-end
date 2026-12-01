"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FormChamado from "../../../components/FormChamado/FormChamado";
import Mensagem from "../../../components/Mensagem/Mensagem";
import {
  categorias,
  adicionarChamado,
  obterUsuarioLogado,
  assinarMudancaUsuario,
} from "../../../dados/exemplo.js";

export default function NovoChamado() {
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
  }, []);

  if (carregando) {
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

  function handleSalvar(dados) {
    if (salvo) return;

    adicionarChamado({ ...dados, aberto_por: usuario.nome });
    setSalvo(true);
    timerRef.current = setTimeout(() => router.push("/"), 1200);
  }

  return (
    <section>
      <h1>Novo chamado</h1>

      {salvo && (
        <Mensagem tipo="sucesso">
          Chamado cadastrado! Voltando para a lista...
        </Mensagem>
      )}

      <FormChamado
        key={formKey}
        categorias={categorias}
        onSalvar={handleSalvar}
        textoBotao="Cadastrar chamado"
        desabilitado={salvo}
      />

      <p style={{ marginTop: "1rem" }}>
        <Link href="/" className="botao secundario">
          Voltar
        </Link>
      </p>
    </section>
  );
}