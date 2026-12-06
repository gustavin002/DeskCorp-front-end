"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSessao, sair } from "@/lib/sessao";
import styles from "./Cabecalho.module.css";

export default function Cabecalho() {
  const { usuario } = useSessao();
  const router = useRouter();

  const handleSair = () => {
    sair();
    router.push("/");
  };

  let blocoConta = null;
  if (usuario) {
    blocoConta = (
      <>
        <span className={styles.usuario}>Olá, {usuario.nome}</span>
        <button
          type="button"
          className={styles.botaoSair}
          onClick={handleSair}
        >
          Sair
        </button>
      </>
    );
  } else {
    blocoConta = (
      <>
        <Link href="/login" className={styles.link}>
          Entrar
        </Link>
        <Link href="/cadastro" className={styles.botaoPrimario}>
          Cadastro
        </Link>
      </>
    );
  }

  return (
    <header className={styles.cabecalho}>
      <div className={styles.conteudo}>
        <div className={styles.esquerda}>
          <Link href="/" className={styles.marca}>
            DeskCorp
          </Link>

          <nav className={styles.nav} aria-label="Navegação principal">
            <Link href="/" className={styles.link}>
              Chamados
            </Link>
            <Link href="/categorias" className={styles.link}>
              Categorias
            </Link>
          </nav>
        </div>

        <div className={styles.conta}>{blocoConta}</div>
      </div>
    </header>
  );
}