"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FormChamado from "../../../components/FormChamado/FormChamado";
import Mensagem from "../../../components/Mensagem/Mensagem";
import { categorias, adicionarChamado } from "../../../dados/exemplo.js";

export default function NovoChamado() {
  const router = useRouter();
  const [salvo, setSalvo] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    setSalvo(false);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setSalvo(false);
      setFormKey((k) => k + 1);
    };
  }, []);

  function handleSalvar(dados) {
    if (salvo) return;

    adicionarChamado(dados);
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