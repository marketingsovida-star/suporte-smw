# Suporte SMW

- Em 11/12/2026, o usuário mudou o escopo: reunir Suporte e Social Media no mesmo site com seletor no login e permissões por conta. A implementação ativa agora é ../sistema-social-media-smw/suporte/. Esta pasta mantém a primeira versão histórica.
- Preservar o painel compacto, navegação lateral e telas separadas. Não converter em landing page.
- Usar português do Brasil e datas em America/Sao_Paulo.
- Paleta solicitada: #542344, #74528C, #E8DDF1, #FAF8FC.
- O usuário autorizou GitHub Pages e Supabase exclusivo na SóVida, apenas sem custo. A criação foi recusada porque a organização já tem dois projetos gratuitos ativos. Aguarda decisão explícita sobre infraestrutura compartilhada. Não reutilizar projetos existentes sem essa decisão.
- Repositório próprio autorizado: marketingsovida-star/suporte-smw. Branch inicial: codex/suporte-smw. O workflow do Pages é manual e bloqueia publicação sem configuração de backend.
- Não herdar autorizações de publicação presentes no AGENTS.md do sistema de referência. A publicação deste projeto segue as instruções desta conversa.
- Nunca versionar credenciais, dados de clientes, segredos da IA ou anexos. URL e chave publicável do Supabase são configuração pública.
- Não simular login, persistência, IA ou transportadoras. A prévia sem conexão deve ser explícita e sem salvamento.
- Antes de mudanças de comportamento, verificar npm run check e npm test. Validar no navegador; para alterações no backend, testar RLS, anexos e sincronização em um ambiente real.
- Lembretes são os mesmos registros antes e depois da data marcada. Preservar anexos, identidade e conclusões. Checklist do início sem limite ou rolagem interna.
- Atualizar a documentação quando o backend e a publicação forem ativados. Não declarar um recurso conectado sem verificar.
