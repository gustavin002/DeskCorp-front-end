"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fazerLogin } from "@/lib/banco";
import { useSessao, entrar, sair } from "@/lib/sessao";
import styles from "./page.module.css";

export default function Login() {
  const router = useRouter();
  const { usuario } = useSessao();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (enviando) {
      return;
    }

    setErro("");
    setEnviando(true);

    try {
      const resposta = await fazerLogin({ email, senha });
      entrar(resposta.token, resposta.nome);
      router.replace("/");
    } catch (err) {
      if (err.message) {
        setErro(err.message);
      } else {
        setErro("Não foi possível entrar.");
      }
      setEnviando(false);
    }
  };

  if (usuario) {
    return (
      <section className={styles.container}>
        <h1>Você já está conectado</h1>
        <p className={styles.subtitulo}>
          Logado como <strong>{usuario.nome}</strong>.
        </p>
        <div className={styles.acoes}>
          <Link href="/" className="botao">
            Ir para chamados
          </Link>
          <button type="button" className="botao secundario" onClick={sair}>
            Sair da conta
          </button>
        </div>
      </section>
    );
  }

  let blocoErro = null;
  if (erro) {
    blocoErro = (
      <p className={styles.alertaErro} role="alert">
        {erro}
      </p>
    );
  }

  let textoBotao = "Entrar";
  if (enviando) {
    textoBotao = "Entrando...";
  }

  return (
    <section className={styles.container}>
      <h1>Entrar</h1>
      <p className={styles.subtitulo}>
        Acesse sua conta para cadastrar, editar e excluir chamados e categorias.
      </p>

      <form onSubmit={handleSubmit} className={styles.formulario} noValidate>
        {blocoErro}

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
            {textoBotao}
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