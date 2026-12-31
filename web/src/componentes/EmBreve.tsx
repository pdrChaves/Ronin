/** Página ainda vazia: diz o que vai aparecer ali e em qual card. */
export function EmBreve({ titulo, descricao, card }: { titulo: string; descricao: string; card: string }) {
  return (
    <section>
      <h1>{titulo}</h1>
      <div className="cartao vazio">
        <p>{descricao}</p>
        <p className="nota">Chega no {card}.</p>
      </div>
    </section>
  );
}
