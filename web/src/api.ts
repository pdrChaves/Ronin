/**
 * Chamadas à API do painel. Sempre JSON, sempre com o cookie de sessão
 * (mesma origem). Uma resposta 401 vira ErroApi com status 401, que o App usa
 * para voltar à tela de login.
 */

export class ErroApi extends Error {
  override name = "ErroApi";
  constructor(
    readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

export async function chamarApi<T>(caminho: string, opcoes: { metodo?: "GET" | "POST"; corpo?: unknown } = {}): Promise<T> {
  const resposta = await fetch(caminho, {
    method: opcoes.metodo ?? "GET",
    credentials: "same-origin",
    headers: opcoes.corpo === undefined ? {} : { "content-type": "application/json" },
    body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
  });
  const dados = (await resposta.json().catch(() => ({}))) as { erro?: string };
  if (!resposta.ok) {
    throw new ErroApi(resposta.status, dados.erro ?? mensagemPadrao(resposta.status));
  }
  return dados as T;
}

function mensagemPadrao(status: number): string {
  if (status === 429) return "Muitas tentativas. Espere 15 minutos e tente de novo.";
  if (status >= 500) return "O servidor teve um problema. Tente de novo em instantes.";
  return `Erro ${status}.`;
}
