GATE: FAIL 13 (round 2 of 3)

Verificação de 10/12/2026. O checker de sites de apresentação não aprovou o layout: exige hero de uma tela, seções de divulgação, `.wrap`, imagem no login, um fato comercial e animação de apresentação. O requisito explícito é um painel compacto com login, menu lateral e telas independentes. Essas exigências não foram aplicadas ao produto. O checker também considera `#inicio` inválido na tela de login, embora seja uma rota do aplicativo, testada no navegador. Nenhum resultado do checker foi ocultado e nenhuma dispensa foi registrada.

Falhas abertas: no-visual, copy-fact, links (rota SPA), moment-none, hero-screen, section-height, section-air, one-section, one-heading, container-edges, row-lines, split-pair e container. Permanecem avisos do checker sobre copy-buttons, skip-link, share-meta e form-fields. O login é um formulário de autenticação com rótulos, não um formulário comercial com campos de contato. Não há domínio público ou imagem social enquanto a hospedagem não for definida.

O contraste da assinatura e o link vazio encontrados na primeira rodada foram corrigidos. O texto decorativo do login não ocupa um nível de título.

## Código e regras de negócio

- `npm run check`: passou.
- `npm test`: 10 testes passaram.
- Datas em Brasília, virada do dia em UTC e mudança de ano.
- Lembrete passa para o dia atual sem cópia e preserva anexos.
- Tarefas recorrentes preservam ocorrências pendentes e conclusões independentes.
- Recorrência semanal, dias úteis e meses com números diferentes de dias.
- Atrasos de envio e entrega separados; prazo do próprio dia não é vencido.
- Pedidos entregues ou cancelados e atendimentos resolvidos não geram retorno em atraso.
- Retorno vinculado preserva o ID e a versão do lembrete nas edições.
- Concluir o lembrete limpa o retorno pendente do atendimento na mesma transação.
- Resolver o atendimento preserva o lembrete concluído; reabertura exige reabrir o atendimento.
- `npm ci --ignore-scripts` e `npm run build`: passaram, SDK oficial reconstruído. Auditoria da instalação: nenhuma vulnerabilidade reportada.

## Navegador

Playwright com navegador real, no servidor HTTP local.

- Oito áreas testadas em 1440, 768, 390 e 320 px: 32 verificações sem transbordamento horizontal do documento.
- Login sem backend informa a ausência da configuração e impede autenticação simulada.
- Prévia explicitamente identificada, sem cadastros ou salvamentos simulados.
- Navegação lateral, modal do pedido, lista do dia, seleção de mês e menu responsivo verificados.
- Células da agenda em 390 px: todas com 136 px de altura.
- Dados artificiais isolados, injetados apenas pelo teste no navegador: checklist mostrou todas as 20 tarefas; calendário mostrou 2 títulos e botão para os 18 restantes; a lista do dia mostrou os 20 registros.
- No mesmo teste isolado, filtro de atraso no envio mostrou somente o pedido pendente; o pedido entregue não apareceu no filtro de atraso na entrega.
- Os dados artificiais e a interceptação foram removidos ao concluir o teste. Não foram gravados no aplicativo ou em banco.
- Console do navegador sem erros ou avisos na verificação inicial.
- Capturas locais em `output/`, ignoradas no Git. Inspeção visual realizada no login desktop, painel desktop e painel mobile.

## Limites e ativação pendente

O backend não está conectado. Não foram verificados contra serviços reais: criação/edição/exclusão persistente, autenticação, permissões do banco, anexos privados, sincronização entre dispositivos, concorrência de escrita, execução do SQL, publicação da função ou geração com IA. A implementação desses caminhos está preparada, mas precisa de validação após criar e configurar o projeto exclusivo.

Não há transportadora conectada. A IA depende de chave, modelo e origem autorizada no servidor. Não existe mensagem enviada automaticamente.

A paleta veio do prompt do usuário e prevalece sobre a regra genérica da skill contrária ao roxo. DM Sans e Instrument Serif seguem a referência. Não foram usadas fotos de estoque, números comerciais, depoimentos ou dados reais de clientes. O nome Suporte SMW foi fornecido pelo usuário.

## Tentativa de ativação gratuita

Após autorização do usuário para GitHub Pages e projeto exclusivo na SóVida, a ferramenta de criação do Supabase recusou o pedido: limite de dois projetos gratuitos ativos. Nenhum projeto foi criado, nenhum plano foi alterado e nenhuma tabela de projeto existente foi modificada. A alternativa de infraestrutura compartilhada exige decisão do usuário e ainda não foi executada.

Repositório separado criado na conta marketingsovida-star. Workflow de publicação manual preparado; empacotamento com lista explícita de arquivos e bloqueio caso a configuração pública do backend esteja ausente. O site ainda não foi publicado.
