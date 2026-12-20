function onOpen() {
  SpreadsheetApp.getUi().createMenu('♟️ Xadrez')
    .addItem('Mover peça', 'mover')
    .addItem('Reiniciar jogo', 'reiniciar')
    .addToUi();
}

var BRANCAS = '♔♕♖♗♘♙';
var PRETAS = '♚♛♜♝♞♟';

function corDaPeca(p) {
  if (BRANCAS.indexOf(p) >= 0) return 'Brancas';
  if (PRETAS.indexOf(p) >= 0) return 'Pretas';
  return '';
}

function casaParaPos(casa) {
  casa = String(casa).trim().toLowerCase();
  if (!/^[a-h][1-8]$/.test(casa)) return null;
  return { x: casa.charCodeAt(0) - 97, y: 8 - Number(casa[1]) };
}

function dentro(x, y) { return x >= 0 && x < 8 && y >= 0 && y < 8; }

function caminhoLivre(tab, x1, y1, x2, y2) {
  var dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
  var x = x1 + dx, y = y1 + dy;
  while (x !== x2 || y !== y2) {
    if (tab[y][x]) return false;
    x += dx; y += dy;
  }
  return true;
}

function movimentoValido(tab, x1, y1, x2, y2, ignorarRei) {
  var peca = tab[y1][x1], destino = tab[y2][x2];
  if (!peca || (x1 === x2 && y1 === y2)) return false;
  var cor = corDaPeca(peca);
  if (destino && corDaPeca(destino) === cor) return false;
  if (destino === '♔' || destino === '♚') return false;
  var dx = x2 - x1, dy = y2 - y1, ax = Math.abs(dx), ay = Math.abs(dy);
  var tipo = '♔♕♖♗♘♙'.indexOf(peca) >= 0 ? '♔♕♖♗♘♙'.indexOf(peca) : '♚♛♜♝♞♟'.indexOf(peca);
  // tipo: 0 rei, 1 dama, 2 torre, 3 bispo, 4 cavalo, 5 peão
  if (tipo === 0) return ax <= 1 && ay <= 1;
  if (tipo === 4) return (ax === 1 && ay === 2) || (ax === 2 && ay === 1);
  if (tipo === 2) return (dx === 0 || dy === 0) && caminhoLivre(tab, x1, y1, x2, y2);
  if (tipo === 3) return ax === ay && caminhoLivre(tab, x1, y1, x2, y2);
  if (tipo === 1) return (dx === 0 || dy === 0 || ax === ay) && caminhoLivre(tab, x1, y1, x2, y2);
  if (tipo === 5) {
    var dir = cor === 'Brancas' ? -1 : 1;
    var inicio = cor === 'Brancas' ? 6 : 1;
    if (dx === 0 && dy === dir && !destino) return true;
    if (dx === 0 && dy === 2 * dir && y1 === inicio && !destino && !tab[y1 + dir][x1]) return true;
    if (ax === 1 && dy === dir && destino) return true;
    return false;
  }
  return false;
}

function reiEmXeque(tab, cor) {
  var rei = cor === 'Brancas' ? '♔' : '♚', rx = -1, ry = -1;
  for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) if (tab[y][x] === rei) { rx = x; ry = y; }
  for (var y2 = 0; y2 < 8; y2++) for (var x2 = 0; x2 < 8; x2++) {
    var p = tab[y2][x2];
    if (p && corDaPeca(p) !== cor) {
      // Para ataque do peão, a casa do rei é tratada como captura.
      var copia = tab.map(function(l) { return l.slice(); });
      copia[ry][rx] = cor === 'Brancas' ? '♙' : '♟';
      if (movimentoValido(copia, x2, y2, rx, ry, true)) return true;
    }
  }
  return false;
}

function mover() {
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Xadrez');
  var origemTxt = aba.getRange('B15').getValue();
  var destinoTxt = aba.getRange('D15').getValue();
  var vez = aba.getRange('B14').getValue();
  var o = casaParaPos(origemTxt), d = casaParaPos(destinoTxt);
  function aviso(msg) { aba.getRange('B16').setValue(msg); }
  if (!o || !d) { aviso('Digite casas como e2 e e4.'); return; }
  var tab = aba.getRange('B4:I11').getValues();
  var peca = tab[o.y][o.x];
  if (!peca) { aviso('Não tem peça em ' + origemTxt + '.'); return; }
  if (corDaPeca(peca) !== vez) { aviso('Agora é a vez das ' + vez + '.'); return; }
  if (!movimentoValido(tab, o.x, o.y, d.x, d.y, false)) { aviso('Esse movimento não é permitido para essa peça.'); return; }
  var capturada = tab[d.y][d.x];
  var novo = tab.map(function(l) { return l.slice(); });
  novo[d.y][d.x] = peca; novo[o.y][o.x] = '';
  if ((peca === '♙' && d.y === 0)) novo[d.y][d.x] = '♕';
  if ((peca === '♟' && d.y === 7)) novo[d.y][d.x] = '♛';
  if (reiEmXeque(novo, vez)) { aviso('Não pode: seu rei ficaria em xeque.'); return; }
  aba.getRange('B4:I11').setValues(novo);
  var proxima = vez === 'Brancas' ? 'Pretas' : 'Brancas';
  aba.getRange('B14').setValue(proxima);
  if (capturada) aba.getRange('B18').setValue(aba.getRange('B18').getValue() + capturada + ' ');
  var xeque = reiEmXeque(novo, proxima) ? ' Xeque!' : '';
  aviso(peca + ' ' + origemTxt + ' → ' + destinoTxt + '.' + xeque + ' Vez das ' + proxima + '.');
  aba.appendRow([new Date(), vez, origemTxt, destinoTxt, capturada || '']);
}

function reiniciar() {
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Xadrez');
  var tab = [
    ['♜','♞','♝','♛','♚','♝','♞','♜'],
    ['♟','♟','♟','♟','♟','♟','♟','♟'],
    ['','','','','','','',''], ['','','','','','','',''],
    ['','','','','','','',''], ['','','','','','','',''],
    ['♙','♙','♙','♙','♙','♙','♙','♙'],
    ['♖','♘','♗','♕','♔','♗','♘','♖']
  ];
  aba.getRange('B4:I11').setValues(tab);
  aba.getRange('B14').setValue('Brancas');
  aba.getRange('B15').setValue('e2');
  aba.getRange('D15').setValue('e4');
  aba.getRange('B16').setValue('Jogo reiniciado. Vez das Brancas.');
  aba.getRange('B18').setValue('');
}
