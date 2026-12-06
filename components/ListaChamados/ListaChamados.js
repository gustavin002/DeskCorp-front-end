import CardChamado from "../CardChamado/CardChamado";
import Mensagem from "../Mensagem/Mensagem";
import styles from "./ListaChamados.module.css";

export default function ListaChamados({ chamados }) {
  if (chamados.length === 0) {
    return (
      <Mensagem>
        Nenhum chamado encontrado. Mude o filtro ou cadastre um chamado novo.
      </Mensagem>
    );
  }

  const itens = chamados.map((chamado) => {
    return <CardChamado key={chamado.id} chamado={chamado} />;
  });

  return <ul className={styles.lista}>{itens}</ul>;
}