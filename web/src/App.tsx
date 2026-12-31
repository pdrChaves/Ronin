/**
 * Raiz da tela: confere a sessão e mostra o login ou o painel.
 */
import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { chamarApi, ErroApi } from "./api";
import { Layout } from "./componentes/Layout";
import { Fila } from "./paginas/Fila";
import { Historico } from "./paginas/Historico";
import { Login } from "./paginas/Login";
import { NovaOferta } from "./paginas/NovaOferta";
import { Status } from "./paginas/Status";

type EstadoSessao = "verificando" | "entrou" | "saiu" | "erro";

export function App() {
  const [sessao, setSessao] = useState<EstadoSessao>("verificando");

  const verificar = useCallback(async () => {
    try {
      await chamarApi("/api/sessao");
      setSessao("entrou");
    } catch (erro) {
      setSessao(erro instanceof ErroApi && erro.status === 401 ? "saiu" : "erro");
    }
  }, []);

  useEffect(() => {
    void verificar();
  }, [verificar]);

  const sair = async () => {
    await chamarApi("/api/logout", { metodo: "POST" }).catch(() => undefined);
    setSessao("saiu");
  };

  if (sessao === "verificando") return <p className="carregando">Carregando…</p>;
  if (sessao === "erro") {
    return (
      <main className="centro">
        <p>Não foi possível falar com o servidor.</p>
        <button type="button" className="botao" onClick={() => void verificar()}>
          Tentar de novo
        </button>
      </main>
    );
  }
  if (sessao === "saiu") return <Login aoEntrar={() => setSessao("entrou")} />;

  return (
    <Routes>
      <Route element={<Layout aoSair={sair} />}>
        <Route index element={<NovaOferta />} />
        <Route path="fila" element={<Fila />} />
        <Route path="historico" element={<Historico />} />
        <Route path="status" element={<Status />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
