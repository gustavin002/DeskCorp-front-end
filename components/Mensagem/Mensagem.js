import styles from "./Mensagem.module.css";

export default function Mensagem({ tipo = "info", children }) {
  let role = "status";
  if (tipo === "erro") {
    role = "alert";
  }

  return (
    <p className={`${styles.mensagem} ${styles[tipo]}`} role={role}>
      {children}
    </p>
  );
}