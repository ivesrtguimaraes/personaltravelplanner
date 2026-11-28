PERSONAL TRAVEL PLANNER — 1.3.2

ATUALIZAÇÃO: mantenha seu mesmo endereço e repositório. Antes de atualizar, sincronize e exporte um backup JSON privado em cada aparelho com dados importantes. Não envie backups para o GitHub.

1. Descompacte este ZIP. Envie o CONTEÚDO da pasta Personal-Travel-Planner-1.3.2 para a raiz do repositório existente, substituindo os arquivos de mesmo nome. Não envie a pasta externa inteira.
2. Preserve src/cloud-config.js que está no seu GitHub. Este pacote de atualização NÃO contém esse arquivo. Não é necessário executar SQL, configurar outro projeto, criar conta ou mudar as chaves.
3. Faça Commit changes e acompanhe Actions. Abra o app atualizado no computador e no celular. Confira v1.3.2 no Perfil; feche e reabra se necessário. Não limpe os dados do navegador nem desinstale o app para forçar atualização.
4. Confirme que a sincronização está funcionando nos dois aparelhos antes de editar. Se houver conflito, guarde ambos os backups e confira antes de escolher uma cópia.

O QUE MUDOU
- Planejamento: despesa específica (data opcional), verba da viagem (sem data), verba diária e hospedagem.
- Verba geral permite várias despesas. Gastos sem vínculo explícito consomem a verba da categoria quando há uma única candidata (prioridade à verba diária); caso contrário, escolha o vínculo. Para gasto independente use Mais > Vincular à previsão > Gasto independente.
- Despesas específicas podem ficar dentro de uma verba. O valor do item não é somado novamente ao orçamento; compromissos que excedam a verba aumentam a projeção de custo.
- Pagamentos parciais: use + Gasto na previsão ou selecione a previsão ao registrar um gasto; cada pagamento é um registro. Informe o valor quitado na moeda do compromisso se o pagamento tiver sido registrado em outra moeda. Marque que o pagamento quita a despesa quando apropriado.
- Hoje e Dia a dia: navegação por data, programação, atividades gratuitas, previsão diária e pagamentos na data real. Verbas gerais aparecem separadamente. Um compromisso incluído numa verba geral aparece no dia programado, sem nova soma no orçamento total.
- Carteira: Excluir remove um meio de pagamento sem histórico, inclusive da seleção das viagens. Se houver histórico, o app oferece arquivamento para preservar pagamentos e saldos.
- Excel, PDF e CSV evitam somar duas vezes despesas dentro de verbas. O detalhamento identifica a verba vinculada.

EXEMPLO SAN ANDRÉS
1. Planejamento > + Planejar > Verba para toda a viagem. Nome Passeios, categoria Passeios / ingressos, R$ 3.500.
2. Planejamento > + Planejar > Despesa específica. Nome Passeio em San Andrés, categoria Passeios / ingressos, valor original 1.530.000 COP, data do passeio se conhecida. Selecione a verba Passeios em Usar verba existente.
3. No passeio, + Gasto. Data 23/10/2026. Se pagou em BRL, escolha BRL como moeda e informe 1.331,03. No campo Valor deste pagamento na moeda do compromisso, informe 765.000 (COP). Não marque quitação. Salve.
4. A verba tem saldo R$ 2.168,97. O passeio tem 765.000 COP a pagar. O equivalente em BRL depende da cotação do planejamento.
5. Use novamente + Gasto para registrar a segunda metade. O saldo é atualizado sem substituir o primeiro pagamento.

DADOS ANTIGOS
A chave local, a estrutura de autenticação e o armazenamento na nuvem permanecem iguais. Sem migração obrigatória. Uma previsão antiga sem data continua sendo uma despesa específica; para torná-la verba, edite Tipo > Verba para toda a viagem. Pagamentos antigos podem ser revistos em Mais > Ver pagamentos ou Vincular à previsão. Se o pagamento anterior foi menor que o previsto, o app agora considera a diferença em aberto; marque a quitação se já estiver encerrado. Atribuições automáticas de despesas avulsas a verbas únicas são calculadas sem alterar os registros originais.

VALIDAÇÃO
36 testes automatizados aprovados (finanças, exportação e sincronização simulada). A exportação XLSX do caso de exemplo foi aberta e validada estruturalmente. A execução no navegador foi impedida por política do ambiente de testes; interface, Supabase real e Safari/iPhone ainda precisam ser verificados. Não há acesso aos seus dados reais. Os testes locais exigem o arquivo src/cloud-config.js (para testar sem credenciais, use export const cloudConfig={url:'',key:''}; em uma cópia local apenas). Não substitua sua configuração de produção.
