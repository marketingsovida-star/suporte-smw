# Suporte SMW

Projeto independente de atendimento e expedição. O Sistema Social Media SMW foi usado apenas como referência de organização e tipografia; os arquivos, as contas e os dados dele não foram alterados.

## Estado atual

A interface e a integração com o backend estão implementadas. **O banco exclusivo ainda não foi criado/configurado, o login não está ativo e o sistema não está publicado.** `config.js` permanece sem conexão para não reutilizar o banco do outro sistema. A prévia é somente leitura: não simula login, persistência ou respostas de IA.

O usuário autorizou a publicação gratuita no GitHub Pages e a criação do banco na SóVida. Em 10/12/2026, o Supabase recusou a criação porque a organização já possui dois projetos gratuitos ativos. Nenhum banco novo foi criado e não houve upgrade. Aguarda decisão sobre compartilhar a infraestrutura com dados separados ou resolver o limite para manter um banco exclusivo.

Repositório independente: https://github.com/marketingsovida-star/suporte-smw. A publicação pelo GitHub Actions está preparada, com acionamento manual e pacote contendo somente os arquivos estáticos. `scripts/package.mjs` bloqueia a publicação enquanto `config.js` estiver sem backend.

Inicie com Node 22 ou superior:

```sh
npm run dev
```

Abra `http://127.0.0.1:4175/?preview=1` para conhecer as telas. O parâmetro de prévia só funciona quando não existe configuração do Supabase. Depois de conectar o banco, toda entrada exige autenticação real.

## O que foi implementado

- Início compacto com checklist completo do dia e pendências anteriores, avisos de amanhã, contadores e atalhos.
- Tarefas e lembretes com descrição, prazo, prioridade, responsável, cliente/pedido, anexos, links e recorrência diária, dias úteis, semanal e mensal.
- Lembretes aparecem na data sem copiar registros. Recorrências mantêm conclusões por data e pendências anteriores.
- Calendário mensal com altura fixa, títulos truncados e lista completa quando há muitos registros.
- Pedidos com cadastro manual completo, pesquisa, filtros, rastreamento, histórico, retorno e atrasos distintos de envio e entrega. Entregues e cancelados não geram alertas.
- Atendimentos com tipo, prioridade, situação, histórico e lembrete de retorno vinculado. As alterações do atendimento e do lembrete são gravadas na mesma transação.
- Assistente com contexto selecionado, orientações, FAQs, políticas, ajuste de tom, reescrita, resumo e cópia. Sem envio automático.
- Confirmação de salvamento pelo servidor, atualização entre aparelhos a cada 15 segundos e rejeição de alterações com versão desatualizada.

## Ativação do backend

1. Escolher a organização e criar um projeto Supabase exclusivo. Não aplicar o SQL nos projetos existentes. Confirmar previamente qualquer custo diferente de zero.
2. Aplicar `backend/schema.sql` no banco novo. Ele cria tabelas com RLS, transações com controle de versões, restrição de pedidos duplicados e bucket privado.
3. Preencher somente a URL e a chave **publicável** em `config.js`. Nunca incluir senha, chave administrativa ou `service_role` no frontend.
4. Criar os usuários pelo Supabase Auth, sem cadastro público, e cadastrar seus UUIDs em `support_members`. Os membros habilitados compartilham a rotina desta equipe. Não há contas ou senhas definidas no repositório.
5. Desabilitar inscrições públicas no Auth. Validar login, restrições a não membros, dados, anexos, edição concorrente e sincronização com duas sessões reais antes de colocar em uso.
6. Publicar os arquivos estáticos em um repositório próprio no GitHub Pages, mantendo dados particulares fora do Git. Para produção, publicar somente index.html, style.css, app.js, cloud.js, routine.js, model.js, config.js, favicon.svg, .nojekyll e vendor/supabase.js.

## Conexão com a IA

Publicar `backend/functions/support-ai/index.ts` como Edge Function `support-ai`. A função verifica o usuário pelo Auth e exige associação habilitada antes de consultar dados ou chamar o provedor. É compatível com autenticação JWT validada dentro da função, inclusive tokens assimétricos.

Configurar os segredos diretamente no Supabase:

- `AI_API_KEY`: chave privada do provedor.
- `AI_MODEL`: modelo disponível na conta.
- `AI_BASE_URL`: opcional, URL HTTPS compatível com Chat Completions; padrão `https://api.openai.com/v1`.
- `ALLOWED_ORIGINS`: origens autorizadas, separadas por vírgula, sem caminho. Para GitHub Pages, a origem é `https://NOME-DA-CONTA.github.io`.

A chave não é solicitada nem salva no navegador. O botão “Verificar conexão” consulta realmente o modelo no provedor. Sem segredo/modelo, a função informa que não está configurada. O limite é de 60 chamadas por conta por hora, incluindo verificações. Somente os registros selecionados, os últimos 12 eventos de histórico e as orientações são enviados ao provedor; arquivos e links de anexos não são enviados. A equipe precisa revisar cada resposta e confirmar informações ausentes.

Não existe integração automática de transportadoras.

## Verificação e dependências

```sh
npm run check
npm test
```

Para atualizar o SDK empacotado:

```sh
npm ci
npm run build
```

O SDK oficial do Supabase está fixado em `2.120.0`; o lockfile está versionado. O servidor local não expõe arquivos ocultos, scripts, testes ou backend. Consulte `VERIFICACAO.md` para os resultados e limites dos testes.
