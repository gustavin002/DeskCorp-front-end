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

const montarEstadoInicial = (valoresIniciais) => {
  let categoriaId = "";
  if (valoresIniciais.categoria_id) {
    categoriaId = String(valoresIniciais.categoria_id);
  }

  return {
    ...vazio,
    ...valoresIniciais,
    categoria_id: categoriaId,
  };
};

const validar = (valores, mostrarStatus) => {
  const errosEncontrados = {};

  const tituloTrim = valores.titulo.trim();
  if (
    tituloTrim.length < LIMITES_TEXTO.titulo.min ||
    valores.titulo.length > LIMITES_TEXTO.titulo.max
  ) {
    errosEncontrados.titulo = LIMITES_TEXTO.titulo.mensagem;
  }

  const descricaoTrim = valores.descricao.trim();
  if (
    descricaoTrim.length < LIMITES_TEXTO.descricao.min ||
    valores.descricao.length > LIMITES_TEXTO.descricao.max
  ) {
    errosEncontrados.descricao = LIMITES_TEXTO.descricao.mensagem;
  }

  if (!prioridades.includes(valores.prioridade)) {
    errosEncontrados.prioridade = "Escolha baixa, média ou alta.";
  }

  if (mostrarStatus) {
    if (!statusLista.includes(valores.status)) {
      errosEncontrados.status = "Escolha aberto, em andamento ou resolvido.";
    }
  }

  if (!valores.categoria_id) {
    errosEncontrados.categoria_id = "Escolha uma categoria.";
  }

  return errosEncontrados;
};

export default function FormChamado({
  valoresIniciais = vazio,
  categorias,
  onSalvar,
  onAlterar,
  textoBotao = "Salvar chamado",
  mostrarStatus = false,
  desabilitado = false,
}) {
  const [valores, setValores] = useState(() => {
    return montarEstadoInicial(valoresIniciais);
  });
  const [erros, setErros] = useState({});

  useEffect(() => {
    setValores(montarEstadoInicial(valoresIniciais));
    setErros({});
  }, [valoresIniciais]);

  const mudar = (e) => {
    const { name, value } = e.target;
    const regra = LIMITES_TEXTO[name];

    if (onAlterar) {
      onAlterar();
    }

    if (regra) {
      if (value.length > regra.max) {
        setValores((anterior) => {
          return {
            ...anterior,
            [name]: value.slice(0, regra.max),
          };
        });
        setErros((anterior) => {
          return {
            ...anterior,
            [name]: regra.mensagem,
          };
        });
        return;
      }

      setValores((anterior) => {
        return {
          ...anterior,
          [name]: value,
        };
      });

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

    setValores((anterior) => {
      return {
        ...anterior,
        [name]: value,
      };
    });

    setErros((anterior) => {
      if (!anterior[name]) {
        return anterior;
      }
      const proximo = { ...anterior };
      delete proximo[name];
      return proximo;
    });
  };

  const enviar = (e) => {
    e.preventDefault();

    if (desabilitado) {
      return;
    }

    const novosErros = validar(valores, mostrarStatus);
    setErros(novosErros);

    if (Object.keys(novosErros).length === 0) {
      const tituloFormatado = capitalizarPrimeiraLetra(valores.titulo);
      const descricaoFormatada = capitalizarPrimeiraLetra(valores.descricao);

      setValores((anterior) => {
        return {
          ...anterior,
          titulo: tituloFormatado,
          descricao: descricaoFormatada,
        };
      });

      let statusFinal = "aberto";
      if (mostrarStatus) {
        statusFinal = valores.status;
      }

      onSalvar({
        ...valores,
        titulo: tituloFormatado,
        descricao: descricaoFormatada,
        categoria_id: Number(valores.categoria_id),
        status: statusFinal,
      });
    }
  };

  const opcoesCategorias = categorias.map((item) => {
    return (
      <option key={item.id} value={item.id}>
        {item.nome}
      </option>
    );
  });

  const opcoesPrioridades = prioridades.map((item) => {
    let texto = item;
    if (rotulosPrioridade[item]) {
      texto = rotulosPrioridade[item];
    }

    return (
      <option key={item} value={item}>
        {capitalizarPrimeiraLetra(texto)}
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

  let erroTitulo = null;
  if (erros.titulo) {
    erroTitulo = <span className={styles.erro}>{erros.titulo}</span>;
  }

  let erroDescricao = null;
  if (erros.descricao) {
    erroDescricao = <span className={styles.erro}>{erros.descricao}</span>;
  }

  let erroCategoria = null;
  if (erros.categoria_id) {
    erroCategoria = <span className={styles.erro}>{erros.categoria_id}</span>;
  }

  let erroPrioridade = null;
  if (erros.prioridade) {
    erroPrioridade = <span className={styles.erro}>{erros.prioridade}</span>;
  }

  let erroStatus = null;
  if (erros.status) {
    erroStatus = <span className={styles.erro}>{erros.status}</span>;
  }

  const campoPrioridade = (
    <label>
      Prioridade
      <select
        name="prioridade"
        value={valores.prioridade}
        onChange={mudar}
      >
        {opcoesPrioridades}
      </select>
      {erroPrioridade}
    </label>
  );

  let blocoPrioridadeEStatus = campoPrioridade;
  if (mostrarStatus) {
    blocoPrioridadeEStatus = (
      <div className={styles.linha}>
        {campoPrioridade}
        <label>
          Status
          <select name="status" value={valores.status} onChange={mudar}>
            {opcoesStatus}
          </select>
          {erroStatus}
        </label>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={enviar} noValidate>
      <label>
        Título
        <input name="titulo" value={valores.titulo} onChange={mudar} />
        {erroTitulo}
      </label>

      <label>
        Descrição
        <textarea
          name="descricao"
          rows={5}
          value={valores.descricao}
          onChange={mudar}
        />
        {erroDescricao}
      </label>

      <label>
        Categoria
        <select
          name="categoria_id"
          value={valores.categoria_id}
          onChange={mudar}
        >
          <option value="">Selecione...</option>
          {opcoesCategorias}
        </select>
        {erroCategoria}
      </label>

      {blocoPrioridadeEStatus}

      <button type="submit" className="botao" disabled={desabilitado}>
        {textoBotao}
      </button>
    </form>
  );
}