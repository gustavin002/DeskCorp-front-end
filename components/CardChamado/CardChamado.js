import Link from "next/link";
import {
  rotulosPrioridade,
  capitalizarPrimeiraLetra,
} from "../../dados/exemplo.js";
import styles from "./CardChamado.module.css";

export default function CardChamado({ chamado }) {
  let prioridadeTexto = chamado.prioridade;
  if (rotulosPrioridade[chamado.prioridade]) {
    prioridadeTexto = rotulosPrioridade[chamado.prioridade];
  }

  return (
    <li className={styles.card}>
      <Link href={`/chamados/${chamado.id}`} className={styles.titulo}>
        {chamado.titulo}
      </Link>
      <p className={styles.categoria}>{chamado.categoria}</p>
      <div className={styles.etiquetas}>
        <span className={`etiqueta ${chamado.prioridade}`}>
          Prioridade {prioridadeTexto}
        </span>
        <span className="etiqueta status">
          {capitalizarPrimeiraLetra(chamado.status)}
        </span>
      </div>
    </li>
  );
}