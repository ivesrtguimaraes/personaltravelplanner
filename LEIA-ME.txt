PERSONAL TRAVEL PLANNER — 1.3.5

ATUALIZAÇÃO
1. Exporte um backup privado em Perfil e confira a sincronização dos aparelhos.
2. Extraia o ZIP. Envie o CONTEÚDO da pasta Personal-Travel-Planner-1.3.5 à raiz do mesmo repositório GitHub, substituindo os arquivos de mesmo nome.
3. Preserve src/cloud-config.js (omitido de propósito). Não execute SQL nem altere o Supabase. Não publique backups.
4. Faça commit, confira a publicação em Actions e atualize Mac e iPhone. Confirme v1.3.5 em Perfil. Não limpe os dados do navegador. Evite editar com versões diferentes nos dispositivos.
5. O campo de limite manual das versões antigas deixou de ser utilizado. O orçamento passa a ser a soma das previsões e verbas-raiz sem duplicações; por isso o total mostrado pode mudar. Nenhum lançamento antigo é apagado por essa atualização.

USO
- Resumo: Orçamento (soma do planejamento), Gasto e Saldo. Não existe um segundo limite independente. As verbas de categorias aparecem abaixo.
- Transferir verba: Resumo > Por categoria > Transferir verba (também em Planejamento). Escolha origem, destino (categorias já planejadas) e valor. O total da viagem permanece igual. Alimentação agrega café, almoço, jantar, lanches e alimentação geral. O ajuste considera a parcela disponível, sem consumir valores já gastos nem compromissos protegidos ou fixos. As sugestões das próximas refeições são recalculadas. A transferência é alocada em reais na parte do seu grupo; não altera o preço contratado de terceiros ou a moeda original. Caso o destino não exista no planejamento, crie a verba correspondente antes. As transferências não são pagamentos e não modificam a poupança.
- A seção recolhida Transferências de verba mostra o histórico. Desfazer reverte a última transferência; não elimina gastos já realizados. Antes de excluir ou alterar a categoria de uma previsão que tenha participado da transferência, desfaça as transferências correspondentes em ordem inversa. 
- O quadro Alimentação · orçamento dinâmico foi removido. As sugestões continuam na própria previsão e no lançamento da refeição; não alteram o valor original.
- Encerrar viagem: Resumo > Encerrar viagem. O relatório é aberto automaticamente e mostra o resultado comparado ao orçamento planejado, inclusive economia ou excesso. Verbas não utilizadas deixam de ser reservadas. Despesas específicas protegidas ou parcialmente pagas ainda não quitadas continuam aparecendo como compromissos; o saldo após quitação é mostrado separadamente. Confira compromissos antes de encerrar. Parcelamentos futuros permanecem na Poupança.
- A viagem concluída fica disponível para consulta e entra nas Análises. Para corrigir ou complementar registros, toque Reabrir viagem. A exclusão integral da viagem permanece em Configuração.
- Relatório e Excel: comparação por categoria do orçamento original, orçamento após transferências e gasto, saldo e histórico de transferências. Fluxo mensal e pagamentos continuam disponíveis.

VALIDAÇÃO
66 testes automatizados Node aprovados, incluindo transferências, preservação do total, ajustes de refeições, proteção de compromissos, encerramento e exportação XLSX. Teste de interação em Chromium em página isolada com armazenamento simulado: transferência, resumo, agenda sem quadro, encerramento/reabertura e ausência de overflow horizontal no resumo a 320/390/1280 px. O ambiente bloqueia navegação HTTP; publicação real, Safari, service worker e conexão real ao Supabase não foram testados. Faça backup antes de atualizar.
