/**
 * Estrutura do painel: barra no topo e menu. No celular o menu fica embaixo,
 * ao alcance do polegar; a partir de 768px ele sobe para a barra do topo.
 */
import { NavLink, Outlet } from "react-router";

const ITENS = [
  { para: "/", rotulo: "Nova oferta", icone: "＋" },
  { para: "/fila", rotulo: "Fila", icone: "☰" },
  { para: "/historico", rotulo: "Histórico", icone: "↺" },
  { para: "/status", rotulo: "Status", icone: "●" },
] as const;

export function Layout({ aoSair }: { aoSair: () => void }) {
  return (
    <div className="painel">
      <header className="topo">
        <span className="marca">Ronin</span>
        <nav className="menu" aria-label="Seções do painel">
          {ITENS.map((item) => (
            <NavLink key={item.para} to={item.para} end={item.para === "/"} className="menu-item">
              <span className="menu-icone" aria-hidden="true">
                {item.icone}
              </span>
              <span>{item.rotulo}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="botao botao-discreto" onClick={aoSair}>
          Sair
        </button>
      </header>
      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  );
}
