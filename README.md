# Xadrez no Google Planilhas

Jogo de xadrez para dois jogadores dentro do Google Planilhas, usando JavaScript (Apps Script).

## Como usar

1. Crie uma planilha com uma aba chamada `Xadrez`, com o tabuleiro em `B4:I11`, a vez em `B14`, a origem em `B15`, o destino em `D15`, a mensagem em `B16` e as capturadas em `B18`.
2. Na planilha, abra **Extensões → Apps Script**.
3. Cole o conteúdo de `xadrez.gs`, salve e atualize a planilha.
4. Digite a origem e o destino, por exemplo `e2` → `e4`, e use o menu **♟️ Xadrez → Mover peça**.

O código valida os movimentos, troca a vez, registra capturas e avisa xeque. Roque e captura en passant ainda não estão incluídos.

## Jogo no navegador

Abra `index.html` no navegador para jogar: tabuleiro completo com regras oficiais (roque, en passant, promoção, xeque, xeque-mate e empates), modo 2 jogadores e modo contra o computador em 3 níveis, histórico de lances, peças capturadas, desfazer e virar o tabuleiro.

Em breve: regras personalizadas.
