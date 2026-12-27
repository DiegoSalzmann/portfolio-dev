function gerarResumo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const origem = ss.getSheetByName('Exemplo');
  if (!origem) throw new Error('Crie a aba Exemplo com Categoria e Status.');
  const valores = origem.getDataRange().getValues();
  const contagem = new Map();
  valores.slice(1).forEach(([categoria, status]) => {
    if (categoria && status === 'Revisar') contagem.set(String(categoria), (contagem.get(String(categoria)) || 0) + 1);
  });
  const linhas = [['Categoria', 'Ocorrências'], ...Array.from(contagem).sort((a,b)=>b[1]-a[1])];
  const destino = ss.getSheetByName('Resumo demo') || ss.insertSheet('Resumo demo');
  destino.clearContents();
  destino.getRange(1,1,linhas.length,2).setValues(linhas);
  destino.getRange(1,1,1,2).setFontWeight('bold');
  destino.autoResizeColumns(1,2);
}
