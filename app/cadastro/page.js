"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cadastrarUsuario } from "@/lib/banco";
import styles from "./page.module.css";

export default function Cadastro() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (enviando) {
      return;
    }

    setErro("");

    if (senha !== confirmarSenha) {
      setErro("A senha e a confirmação de senha devem ser iguais.");
      return;
    }

    setEnviando(true);

    try {
      await cadastrarUsuario({ nome, email, senha });
      router.push("/login");
    } catch (err) {
      if (err.message) {
        setErro(err.message);
      } else {
        setErro("Não foi possível concluir o cadastro.");
      }
      setEnviando(false);
    }
  };

  let blocoErro = null;
  if (erro) {
    blocoErro = (
      <p className={styles.alertaErro} role="alert">
        {erro}
      </p>
    );
  }

  let textoBotao = "Criar conta";
  if (enviando) {
    textoBotao = "Cadastrando...";
  }

  return (
    <section className={styles.container}>
      <h1>Cadastro</h1>
      <p className={styles.subtitulo}>
        Crie sua conta para abrir e acompanhar chamados de TI.
      </p>

      <form onSubmit={handleSubmit} className={styles.formulario} noValidate>
        {blocoErro}

        <div className={styles.campo}>
          <label htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            name="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Maria Silva"
            autoComplete="name"
            required
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="maria@empresa.com"
            autoComplete="email"
            required
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            name="senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Mínimo de 6 caracteres"
            autoComplete="new-password"
            required
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="confirmarSenha">Confirmar senha</label>
          <input
            id="confirmarSenha"
            name="confirmarSenha"
            type="password"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            placeholder="Repita a senha"
            autoComplete="new-password"
            required
          />
        </div>

        <div className={styles.acoes}>
          <button type="submit" className="botao" disabled={enviando}>
            {textoBotao}
          </button>
          <Link href="/" className="botao secundario">
            Voltar
          </Link>
        </div>

        <p className={styles.rodape}>
          Já tem uma conta? <Link href="/login">Entrar</Link>
        </p>
      </form>
    </section>
  );
}