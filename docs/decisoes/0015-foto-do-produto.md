# 0015. Foto do produto pela URL da Amazon, baixada só no envio

**Status:** aceita · **Data:** 2026-12-28

## Contexto
Um post com foto converte mais. As regras do Programa de Associados proíbem extrair dados da página da Amazon por robô, guardar ou cachear imagens e alterá-las; elas permitem guardar o link da imagem por até 24h e exibir o conteúdo no Site declarado.

A prévia automática do link não serve no WhatsApp: no WhatsApp Web, quem gera a prévia é quem envia. O Baileys baixaria a página da Amazon para montá-la, o que é extração por robô. No Telegram, a prévia é gerada pelos servidores do Telegram.

## Decisão
- A pessoa informa o endereço da foto (`m.media-amazon.com`, "Copiar endereço da imagem" na página do produto).
- O sistema guarda **só a URL**, válida por 24h a partir de quando foi informada.
- Na hora do envio, a foto é baixada **em memória**, enviada como mensagem de foto com o texto e o link na legenda, e descartada. Não vai para disco nem para o banco.
- A foto nunca é alterada: nada de marca d'água, recorte ou moldura.
- Sem URL de foto, o post sai só com texto.
- A prévia do Baileys fica desligada (`linkPreview: null`), para o servidor não acessar a página da Amazon.

## Consequências
- **Zona cinzenta assumida pelo dono do projeto:** o projeto não guarda nem altera a imagem, mas o WhatsApp e o Telegram ficam com uma cópia da foto enviada.
- Para cada oferta, a pessoa cola link, título e endereço da foto. É o custo de não extrair dados até a Creators API ser liberada.
- O download usa o User-Agent padrão do Node, sem se passar por navegador.
- O banco de posts (F1.6) não pode reaproveitar a URL da foto depois de 24h.
