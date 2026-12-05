"use client";
import { useState, useEffect } from "react";
import {
  prioridades,
  rotulosPrioridade,
  statusLista,
  capitalizarPrimeiraLetra,
} from "../../dados/exemplo.js";
import styles from "./FormChamado.module.css";

const vazio = {
  titulo: "",
  descricao: "",
  prioridade: "media",
  status: "aberto",
  categoria_id: "",
};

const LIMITES_TEXTO = {
  titulo: {
    min: 5,
    max: 100,
    mensagem: "O título precisa ter de 5 a 100 caracteres.",
  },
  descricao: {
    min: 5,
    max: 255,
    mensagem: "A descrição precisa ter de 5 a 255 caracteres.",
  },
};

function montarEstadoInicial(valoresIniciais) {
  return {
    ...vazio,
    ...valoresIniciais,
    categoria_id: valoresIniciais.categoria_id
      ? String(valoresIniciais.categoria_id)
      : "",
  };
}

function validar(v, mostrarStatus) {
  const e = {};
  const tituloTrim = v.titulo.trim();
  if (
    tituloTrim.length < LIMITES_TEXTO.titulo.min ||
    v.titulo.length > LIMITES_TEXTO.titulo.max
  ) {
    e.titulo = LIMITES_TEXTO.titulo.mensagem;
  }

  const descricaoTrim = v.descricao.trim();
  if (
    descricaoTrim.length < LIMITES_TEXTO.descricao.min ||
    v.descricao.length > LIMITES_TEXTO.descricao.max
  ) {
    e.descricao = LIMITES_TEXTO.descricao.mensagem;
  }

  if (!prioridades.includes(v.prioridade)) {
    e.prioridade = "Escolha baixa, média ou alta.";
  }
  if (mostrarStatus && !statusLista.includes(v.status)) {
    e.status = "Escolha aberto, em andamento ou resolvido.";
  }
  if (!v.categoria_id) {
    e.categoria_id = "Escolha uma categoria.";
  }
  return e;
}

export default function FormChamado({
  valoresIniciais = vazio,
  categorias,
  onSalvar,
  onAlterar,
  textoBotao = "Salvar chamado",
  mostrarStatus = false,
  desabilitado = false,
}) {
  const [valores, setValores] = useState(() =>
    montarEstadoInicial(valoresIniciais)
  );
  const [erros, setErros] = useState({});

  // Mantém os campos sincronizados se valoresIniciais atualizar (ex: após editar)
  useEffect(() => {
    setValores(montarEstadoInicial(valoresIniciais));
    setErros({});
  }, [valoresIniciais]);

  function mudar(e) {
    const { name, value } = e.target;
    const regra = LIMITES_TEXTO[name];

    if (onAlterar) onAlterar();

    if (regra) {
      if (value.length > regra.max) {
        setValores((anterior) => ({
          ...anterior,
          [name]: value.slice(0, regra.max),
        }));
        setErros((anterior) => ({ ...anterior, [name]: regra.mensagem }));
        return;
      }

      setValores((anterior) => ({ ...anterior, [name]: value }));

      setErros((anterior) => {
        const proximo = { ...anterior };
        if (value.trim().length < regra.min) {
          proximo[name] = regra.mensagem;
        } else {
          delete proximo[name];
        }
        return proximo;
      });
      return;
    }

    setValores((anterior) => ({ ...anterior, [name]: value }));
    setErros((anterior) => {
      if (!anterior[name]) return anterior;
      const proximo = { ...anterior };
      delete proximo[name];
      return proximo;
    });
  }

  function enviar(e) {
    e.preventDefault();
    if (desabilitado) return;

    const novosErros = validar(valores, mostrarStatus);
    setErros(novosErros);
    if (Object.keys(novosErros).length === 0) {
      const tituloFormatado = capitalizarPrimeiraLetra(valores.titulo);
      const descricaoFormatada = capitalizarPrimeiraLetra(valores.descricao);

      setValores((anterior) => ({
        ...anterior,
        titulo: tituloFormatado,
        descricao: descricaoFormatada,
      }));

      onSalvar({
        ...valores,
        titulo: tituloFormatado,
        descricao: descricaoFormatada,
        categoria_id: Number(valores.categoria_id),
        status: mostrarStatus ? valores.status : "aberto",
      });
    }
  }

  return (
    <form className={styles.form} onSubmit={enviar} noValidate>
      <label>
        Título
        <input name="titulo" value={valores.titulo} onChange={mudar} />
        {erros.titulo && <span className={styles.erro}>{erros.titulo}</span>}
      </label>

      <label>
        Descrição
        <textarea
          name="descricao"
          rows={5}
          value={valores.descricao}
          onChange={mudar}
        />
        {erros.descricao && (
          <span className={styles.erro}>{erros.descricao}</span>
        )}
      </label>

      <label>
        Categoria
        <select
          name="categoria_id"
          value={valores.categoria_id}
          onChange={mudar}
        >
          <option value="">Selecione...</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        {erros.categoria_id && (
          <span className={styles.erro}>{erros.categoria_id}</span>
        )}
      </label>

      {mostrarStatus ? (
        <div className={styles.linha}>
          <label>
            Prioridade
            <select
              name="prioridade"
              value={valores.prioridade}
              onChange={mudar}
            >
              {prioridades.map((p) => (
                <option key={p} value={p}>
                  {capitalizarPrimeiraLetra(rotulosPrioridade[p] || p)}
                </option>
              ))}
            </select>
            {erros.prioridade && (
              <span className={styles.erro}>{erros.prioridade}</span>
            )}
          </label>
          <label>
            Status
            <select name="status" value={valores.status} onChange={mudar}>
              {statusLista.map((s) => (
                <option key={s} value={s}>
                  {capitalizarPrimeiraLetra(s)}
                </option>
              ))}
            </select>
            {erros.status && (
              <span className={styles.erro}>{erros.status}</span>
            )}
          </label>
        </div>
      ) : (
        <label>
          Prioridade
          <select
            name="prioridade"
            value={valores.prioridade}
            onChange={mudar}
          >
            {prioridades.map((p) => (
              <option key={p} value={p}>
                {capitalizarPrimeiraLetra(rotulosPrioridade[p] || p)}
              </option>
            ))}
          </select>
          {erros.prioridade && (
            <span className={styles.erro}>{erros.prioridade}</span>
          )}
        </label>
      )}

      <button type="submit" className="botao" disabled={desabilitado}>
        {textoBotao}
      </button>
    </form>
  );
}