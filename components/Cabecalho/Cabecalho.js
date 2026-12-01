"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  obterUsuarioLogado,
  assinarMudancaUsuario,
  sairUsuario,
} from "../../dados/exemplo.js";
import styles from "./Cabecalho.module.css";

export default function Cabecalho() {
  const [usuario, setUsuario] = useState(null);
  const router = useRouter();

  useEffect(() => {
    setUsuario(obterUsuarioLogado());
    return assinarMudancaUsuario(setUsuario);
  }, []);

  function handleSair() {
    sairUsuario();
    router.push("/");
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
            {usuario && (
              <Link href="/chamados/novo" className={styles.link}>
                Novo chamado
              </Link>
            )}
          </nav>
        </div>

        <div className={styles.conta}>
          {usuario ? (
            <>
              <span className={styles.usuario}>Olá, {usuario.nome}</span>
              <button
                type="button"
                className={styles.botaoSecundario}
                onClick={handleSair}
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.link}>
                Entrar
              </Link>
              <Link href="/cadastro" className={styles.botaoPrimario}>
                Cadastro
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}