/**
 * fetch de mentira para os testes: responde redirecionamentos pré-definidos
 * e registra quais endereços foram chamados.
 */
export interface RespostaFalsa {
  status: number;
  location?: string;
}

export function criarFetchFalso(rotas: Record<string, RespostaFalsa>) {
  const chamadas: string[] = [];
  const fetchFalso = (async (entrada: string | URL | Request) => {
    const url = entrada instanceof Request ? entrada.url : entrada.toString();
    chamadas.push(url);
    const rota = rotas[url];
    if (!rota) throw new Error(`rota não simulada: ${url}`);
    const headers = new Headers();
    if (rota.location) headers.set("location", rota.location);
    return new Response(null, { status: rota.status, headers });
  }) as typeof fetch;
  return { fetchFalso, chamadas };
}
