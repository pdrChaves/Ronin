/**
 * Sessão do painel: um cookie assinado com o horário em que expira.
 *
 * Como só existe um usuário, não há tabela de sessões: o cookie carrega a
 * validade e a assinatura (HMAC com SESSAO_SEGREDO) impede que alguém forje ou
 * estique a validade. Para derrubar todas as sessões, troque o SESSAO_SEGREDO.
 */
import type { FastifyReply, FastifyRequest } from "fastify";

export const NOME_COOKIE = "ronin_sessao";
export const DURACAO_SESSAO_MS = 7 * 24 * 60 * 60 * 1000;

export interface OpcoesCookie {
  seguro: boolean;
}

/** Abre a sessão: grava o cookie assinado, inacessível a scripts e preso a este site. */
export function abrirSessao(resposta: FastifyReply, agora: Date, opcoes: OpcoesCookie): void {
  const expira = agora.getTime() + DURACAO_SESSAO_MS;
  resposta.setCookie(NOME_COOKIE, String(expira), {
    signed: true,
    httpOnly: true,
    sameSite: "strict",
    secure: opcoes.seguro,
    path: "/",
    maxAge: DURACAO_SESSAO_MS / 1000,
  });
}

/** Fecha a sessão apagando o cookie. */
export function fecharSessao(resposta: FastifyReply, opcoes: OpcoesCookie): void {
  resposta.clearCookie(NOME_COOKIE, { path: "/", httpOnly: true, sameSite: "strict", secure: opcoes.seguro });
}

/** A requisição tem sessão válida? Assinatura correta e ainda dentro da validade. */
export function sessaoValida(requisicao: FastifyRequest, agora: Date): boolean {
  const bruto = requisicao.cookies[NOME_COOKIE];
  if (!bruto) return false;
  const assinado = requisicao.unsignCookie(bruto);
  if (!assinado.valid || assinado.value === null) return false;
  const expira = Number(assinado.value);
  return Number.isFinite(expira) && expira > agora.getTime();
}
