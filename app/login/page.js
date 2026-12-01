"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  emailValido,
  entrarUsuario,
  sairUsuario,
  obterUsuarioLogado,
  assinarMudancaUsuario,
} from "../../dados/exemplo.js";
import styles from "./page.module.css";

export default function Login() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setUsuario(obterUsuarioLogado());
    setEnviando(false);
    setErro("");
    setSucesso("");

    const cancelar = assinarMudancaUsuario(setUsuario);

    return () => {
      cancelar();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!email.trim() || !senha) {
      setErro("Preencha o e-mail e a senha.");
      return;
    }

    if (!emailValido(email)) {
      setErro("Informe um e-mail válido (com caracteres antes e depois do @).");
      return;
    }

    setEnviando(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      entrarUsuario(email, senha);
      setSucesso("Login realizado com sucesso! Redirecionando...");
      timerRef.current = setTimeout(() => router.push("/"), 800);
    } catch (err) {
      setErro(err.message || "Não foi possível entrar.");
      setEnviando(false);
    }
  }

  if (usuario && !sucesso) {
    return (
      <section className={styles.container}>
        <h1>Você já está conectado</h1>
        <p className={styles.subtitulo}>
          Logado como <strong>{usuario.nome}</strong> ({usuario.email}).
        </p>
        <div className={styles.acoes}>
          <Link href="/" className="botao">
            Ir para chamados
          </Link>
          <button
            type="button"
            className="botao secundario"
            onClick={sairUsuario}
          >
            Sair da conta
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <h1>Entrar</h1>
      <p className={styles.subtitulo}>
        Acesse sua conta para cadastrar, editar e excluir chamados e categorias.
      </p>

      <form onSubmit={handleSubmit} className={styles.formulario} noValidate>
        {erro && (
          <p className={styles.alertaErro} role="alert">
            {erro}
          </p>
        )}

        {sucesso && (
          <p className={styles.alertaSucesso} role="status">
            {sucesso}
          </p>
        )}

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
            placeholder="Sua senha"
            autoComplete="current-password"
            required
          />
        </div>

        <div className={styles.acoes}>
          <button type="submit" className="botao" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
          <Link href="/" className="botao secundario">
            Voltar
          </Link>
        </div>

        <p className={styles.rodape}>
          Ainda não tem uma conta? <Link href="/cadastro">Criar conta</Link>
        </p>
      </form>
    </section>
  );
}