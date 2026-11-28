# Personal Travel Planner 1.3.2

Atualização do aplicativo existente. Consulte `LEIA-ME.txt` para instalação, exemplos, regras de cálculo e validação. Não substitua `src/cloud-config.js` do seu repositório. A configuração de nuvem existente não muda.

Para configurar um projeto novo, consulte `SINCRONIZACAO.md` e `SUPABASE.sql`. Esses arquivos não precisam ser executados em instalações já configuradas.

Código modular: `src/engine.js` (finanças), `src/app.js` (interface), `src/cloud.js` (sincronização), `src/storage.js` (armazenamento e câmbio), `src/reports.js` (relatórios). Testes: `npm test`, com Node.js e arquivo de configuração local.
