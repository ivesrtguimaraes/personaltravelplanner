PERSONAL TRAVEL PLANNER — 1.3.3

ATUALIZAR SEM PERDER DADOS
1. Sincronize Mac e iPhone e exporte um backup JSON de cada aparelho. Não publique os backups.
2. Descompacte o ZIP. Envie o CONTEÚDO da pasta Personal-Travel-Planner-1.3.3 para a raiz do mesmo repositório GitHub, substituindo os arquivos de mesmo nome.
3. Preserve src/cloud-config.js no repositório. O ZIP de atualização não inclui esse arquivo. Não execute SQL novamente. O banco de dados existente é compatível.
4. Aguarde a publicação em Actions. Reabra o aplicativo no Mac e iPhone. Confira a versão 1.3.3 em Perfil. Não limpe armazenamento, nem desinstale o app. Se houver conflito, exporte as duas versões antes de escolher uma.

DIA A DIA
- Uma única aba Dia a dia, com botão Hoje, calendário, dias anterior/próximo e programação ordenada por hora.
- Horários padrão de refeições: 08:00, 12:00 e 18:00. Ao criar despesas diárias, informe outro horário se quiser. Use Horários das refeições para alterar um período, ou Horário no próprio item para alterar somente aquele dia. A alteração não cria outro gasto.
- + Previsão: deslocamento, refeição ou outra despesa com data e hora. + Atividade: compromisso gratuito. + Gasto: despesa realizada na hora selecionada (ou avulsa). Verbas sem data ficam separadas. Ao adicionar um gasto a um item já planejado, confira a data efetiva do pagamento.

POUPANÇA VIAGEM
- Novo menu Poupança. Nacional e Internacional têm saldos separados.
- Aporte recorrente: mensal a partir de um mês; opcionalmente, um valor recorrente para um mês específico a cada ano. A regra anual substitui a mensal naquele mês. Aporte do mês substitui ambas, inclusive com zero. Não se soma o aporte recorrente ao específico.
- Consulte os meses na tabela ou pelo seletor; escolha horizonte de 12 ou 24 meses. Veja entradas, saídas e saldo acumulado; selecione um mês para ver os detalhes.
- O saldo é uma projeção de controle, não o saldo bancário real. Aportes recorrentes não confirmados e faturas programadas não são confirmados junto ao banco.
- Carteira > + Saldo: escolha Poupança Nacional ou Internacional, valor em reais e valor recebido. Vincule à viagem para constar em seu relatório. A aquisição reduz a poupança uma vez; transferências entre carteiras não a reduzem de novo. Gasto com saldo previamente adquirido deve usar a baixa de saldo da carteira. Pix direto, débito direto e dinheiro não previamente registrado como saldo reduzem a poupança da viagem.
- Compras de moeda anteriores sem fonte explícita são classificadas pela viagem vinculada ou, na ausência, moeda estrangeira = Internacional e BRL = Nacional. Confira e edite as movimentações antigas. Confira também se os aportes anteriores representavam dinheiro bruto reservado ou já descontado das compras; ajuste se necessário. Não recadastre compras já lançadas. Despesas antigas não vinculadas ao saldo da carteira continuam sendo tratadas como pagamentos diretos: confira as baixas para evitar duplicação.
- Cartões de crédito: abra Carteira > Editar, preencha fechamento e vencimento. A primeira fatura é estimada com essas datas; compras no dia do fechamento são conservadoramente atribuídas ao próximo ciclo. Sem esses dados, assume-se mês seguinte. O mês da primeira fatura pode ser ajustado manualmente no lançamento. O vencimento real depende do emissor.
- Registre parcelas diretamente no gasto (quantidade e primeira fatura). O valor integral continua no orçamento da viagem, e as parcelas no fluxo da poupança. Parcelamentos manuais antigos continuam válidos e não são somados novamente. Confira os antigos na Poupança. Compras no crédito sem parcelamento manual entram automaticamente, inclusive anteriores, com mês estimado quando não havia dados.
- Despesas pagas por outro grupo não saem da sua poupança. Reembolsos/acertos entre grupos ainda não entram automaticamente no fluxo de caixa; confira-os separadamente. Não há movimentação bancária real.

RELATÓRIO
- Nova aba Relatório com orçamento, realizado, saldo, barras por categoria e saídas da poupança por mês, desde a primeira compra/pagamento até o último vencimento. Cada mês mostra também o gasto registrado no período. São perspectivas diferentes: não some ambos.
- Compra de moeda vinculada à viagem consta no mês da aquisição, enquanto o gasto com essa moeda entra no custo realizado na data da despesa.
- Excel: Planejamento, Despesas realizadas e Fluxo mensal. PDF: abra Relatório > PDF e salve pelo diálogo de impressão. Valores das faturas são programados, não baixas confirmadas. Compras de moeda sem viagem vinculada aparecem na Poupança, não no relatório de uma viagem específica.

VALIDAÇÃO
46 testes automatizados aprovados, código validado sintaticamente, Excel aberto com openpyxl e aba Fluxo mensal conferida. Navegação em Chromium bloqueada por ERR_BLOCKED_BY_ADMINISTRATOR; interface, impressão PDF no iPhone e sincronização com o Supabase real precisam ser conferidas pelo usuário. Nenhuma nova conta, chave ou alteração SQL necessária.
