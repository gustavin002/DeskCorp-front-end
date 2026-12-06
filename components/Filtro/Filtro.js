import { capitalizarPrimeiraLetra } from "../../dados/exemplo.js";
import styles from "./Filtro.module.css";

export default function Filtro({
  categorias,
  statusLista,
  categoria,
  setCategoria,
  status,
  setStatus,
}) {
  const opcoesCategorias = categorias.map((item) => {
    return (
      <option key={item.id} value={item.id}>
        {item.nome}
      </option>
    );
  });

  const opcoesStatus = statusLista.map((item) => {
    return (
      <option key={item} value={item}>
        {capitalizarPrimeiraLetra(item)}
      </option>
    );
  });

  return (
    <div className={styles.filtro}>
      <label>
        Categoria
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="">Todas</option>
          {opcoesCategorias}
        </select>
      </label>

      <label>
        Status
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Todos</option>
          {opcoesStatus}
        </select>
      </label>
    </div>
  );
}