/**
 * Tela de login: uma senha só (ADR 0016).
 */
import { type FormEvent, useState } from "react";
import { chamarApi, ErroApi } from "../api";

export function Login({ aoEntrar }: { aoEntrar: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  const entrar = async (evento: FormEvent) => {
    evento.preventDefault();
    setEnviando(true);
    setErro(undefined);
    try {
      await chamarApi("/api/login", { metodo: "POST", corpo: { senha } });
      aoEntrar();
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : "Não foi possível falar com o servidor.");
      setSenha("");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="centro">
      <form className="cartao login" onSubmit={entrar}>
        <h1 className="marca">Ronin</h1>
        <label htmlFor="senha">Senha</label>
        <input
          id="senha"
          type="password"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          autoFocus
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? "erro-login" : undefined}
        />
        {erro && (
          <p id="erro-login" className="erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="botao" disabled={enviando || senha.length === 0}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
