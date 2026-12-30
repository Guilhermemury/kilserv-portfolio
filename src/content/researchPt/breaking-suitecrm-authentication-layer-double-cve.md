---
title: "Quebrando a Camada de Autenticação do SuiteCRM: SQL Injection e LDAP Injection no Fluxo de Login por Diretório"
description: "Passo a passo técnico da identificação, exploração e divulgação responsável de vulnerabilidades de SQL Injection e LDAP Injection no SuiteCRM (CVE-2026-33288 e CVE-2026-33289)."
seoTitle: "SuiteCRM SQL e LDAP Injection: CVE-2026-33288, CVE-2026-33289"
seoDescription: "Um campo não escapado no login por diretório do SuiteCRM levou a bypass de autenticação e SQL injection até admin: CVE-2026-33289 e CVE-2026-33288."
pubDate: 2026-04-20
severity: "High"
tags: ["CVE", "SQL Injection", "LDAP Injection", "Web Security", "SuiteCRM"]
---

## Visão geral

Durante uma auditoria de segurança caixa-branca do **SuiteCRM** — um CRM de código aberto de nível corporativo e amplamente implantado — identifiquei duas vulnerabilidades distintas dentro do fluxo de autenticação baseado em diretório. Ambas as falhas vivem na mesma superfície de ataque: o caminho de código que trata a autenticação quando o suporte a LDAP/Active Directory está habilitado.

O primeiro achado (**CVE-2026-33289**) é um LDAP Injection não autenticado que permite ao atacante burlar completamente a autenticação e obter uma sessão administrativa sem credenciais válidas. O segundo (**CVE-2026-33288**) é um SQL Injection autenticado que permite a um usuário de diretório de baixo privilégio escalar privilégios até Administrador do CRM, manipulando a query de fallback no banco.

---

## A descoberta: como consegui um "Double Kill" no SuiteCRM

A camada de autenticação é a porta de entrada de qualquer aplicação, mas os pontos de integração — como serviços de diretório externos — são notoriamente onde os desenvolvedores deixam a chave embaixo do tapete. Decidi cavar a lógica de login do SuiteCRM, rastreando a jornada exata do parâmetro user_name desde a requisição POST inicial até o processo de bind LDAP.

Ao revisar como o filtro de busca era construído, uma omissão gritante me encarou: a entrada não estava sendo escapada de jeito nenhum. Lembro de pensar: 'Será que pode ser simples assim?' Disparei um payload básico de bypass LDAP e, em milissegundos, o servidor retornou uma sessão admin ativa.

Mas a toca do coelho ia mais fundo.

Notei que, logo após a verificação LDAP, a aplicação disparava uma query de fallback ao banco para carregar o perfil do usuário. Ajustei levemente meu payload, injetei uma única aspa e o backend MySQL engasgou. Tinha acertado a mina de ouro: duas vulnerabilidades críticas — um LDAPi e um SQLi — vivendo dentro do exato mesmo campo de entrada. Um raro 'Double Kill' que aniquilou toda a camada de autenticação. Juntas, essas falhas representam um comprometimento completo e não autenticado de qualquer instância de SuiteCRM que dependa de configurações padrão de diretório corporativo.

---

## Alvo e contexto

O SuiteCRM é um CRM em PHP construído sobre a base de código do SugarCRM, usado por milhares de organizações para gerenciar pipelines de vendas, contatos e dados de negócio. Para esta pesquisa, implantei um ambiente conteinerizado usando Docker para isolar a aplicação e realizar testes caixa-branca com acesso total ao código-fonte.

## Metodologia

A metodologia seguiu duas fases:

1. **Revisão de código** — análise estática dos módulos de autenticação, rastreando o fluxo de dados da entrada do usuário até o bind LDAP e as camadas de query do banco.
2. **PoC manual** — validação dinâmica de cada achado no ambiente conteinerizado antes da divulgação.

---

## CVE-2026-33289 — LDAP Injection: bypass de autenticação não autenticado

### Classe da vulnerabilidade
CWE-90: Neutralização inadequada de elementos especiais usados em uma consulta LDAP

### Padrão de código vulnerável: como o SuiteCRM trata a autenticação por diretório

Quando o "Directory Support" está habilitado no painel de administração do SuiteCRM, a aplicação autentica usuários contra um servidor LDAP configurado antes de recorrer ao banco local. O fluxo de autenticação constrói um filtro de busca LDAP usando o valor `user_name` informado para localizar a entrada do usuário no diretório.

Em PHP, um filtro típico de busca LDAP por nome de usuário é assim:

```
(&(objectClass=person)(uid=<user_name>))
```

A suposição crítica aqui é que `<user_name>` é uma string simples como `jdoe`. A vulnerabilidade surge porque o SuiteCRM falha em escapar caracteres especiais de LDAP antes de embutir a entrada do usuário nesse filtro.

### Causa raiz

A aplicação passava o parâmetro POST `user_name` cru diretamente para a string de filtro LDAP, sem sanitizar os caracteres que carregam significado semântico na linguagem de consulta LDAP. Em LDAP, os seguintes caracteres são caracteres de controle reservados:

| Caractere | Significado |
|-----------|---------|
| `(` `)` | Agrupamento de filtro |
| `*` | Coringa |
| `\|` | Operador OR |
| `&` | Operador AND |
| `!` | Operador NOT |

Ao injetar esses caracteres, o atacante consegue alterar a lógica da consulta antes que ela chegue ao servidor LDAP — o servidor processa o filtro controlado pelo atacante, não o que o desenvolvedor pretendia.

### Exploração

O payload a seguir, fornecido como o parâmetro POST `user_name`, dispara o bypass:

```
admin)(|(&
```

Com a entrada não sanitizada, a aplicação constrói o seguinte filtro:

```
(&(objectClass=person)(uid=admin)(|(&)(userPassword=...)))
```

Destrinchando a lógica injetada:

- `uid=admin` — mira especificamente a conta de administrador.
- `(|(&` — injeta uma cláusula OR contendo um subfiltro AND incondicionalmente verdadeiro (`(&)` sem condições avalia como TRUE no LDAP padrão).
- A verificação de senha passa a ser um ramo opcional do OR, não um requisito.

O servidor LDAP avalia esse filtro e retorna a entrada `admin` como correspondência. O SuiteCRM interpreta isso como uma autenticação bem-sucedida e emite uma sessão administrativa completa — sem que o atacante jamais forneça uma senha válida.

### Impacto

Um atacante remoto não autenticado pode obter uma sessão administrativa do CRM em qualquer instância de SuiteCRM exposta à internet com suporte a diretório habilitado. A partir de uma sessão administrativa, o atacante tem acesso irrestrito a todos os dados do CRM: registros de clientes, dados financeiros de pipeline, informações de contato e notas internas — tudo isso classificável como PII sob o GDPR e marcos regulatórios semelhantes.

---

## CVE-2026-33288 — SQL Injection: escalonamento de privilégios via usuário de diretório autenticado

### Classe da vulnerabilidade
CWE-89: Neutralização inadequada de elementos especiais usados em um comando SQL

### Padrão de código vulnerável: o caminho de autenticação de fallback

Após a autenticação por diretório, o SuiteCRM realiza uma consulta local ao banco para resolver o registro do usuário no CRM e carregar seus dados de sessão. Essa consulta usa o valor `user_name` retornado pelo diretório — ou fornecido pelo cliente — para consultar a tabela `users`.

Quando o suporte a diretório está ativo, o caminho de código que trata essa query de fallback não aplica a mesma sanitização do fluxo de login padrão (não-diretório). Essa inconsistência entre dois caminhos de autenticação é a causa raiz.

### Causa raiz

A aplicação falhou em usar consultas parametrizadas (prepared statements) no módulo de autenticação legado, concatenando em vez disso o `user_name` fornecido pelo usuário diretamente em uma string SQL. Combinado com a lacuna de sanitização no caminho de autenticação por diretório, isso cria um ponto de injeção clássico baseado em UNION.

A query vulnerável conceitualmente era assim:

```sql
SELECT id, status, user_name, user_hash FROM users WHERE user_name = '<user_name>'
```

Sem parametrização, caracteres especiais de SQL em `<user_name>` são interpretados como sintaxe da query.

### Exploração

Um usuário LDAP de baixo privilégio que consiga autenticar no diretório pode fornecer o seguinte payload como nome de usuário:

```sql
jdoe' UNION SELECT '1', 'Active', 'admin', '<MD5_OF_KNOWN_PASSWORD>' -- 
```

Isso transforma a query em:

```sql
SELECT id, status, user_name, user_hash 
FROM users 
WHERE user_name = 'jdoe' 
UNION SELECT '1', 'Active', 'admin', '<MD5_OF_KNOWN_PASSWORD>' -- '
```

O UNION injeta uma linha forjada que a aplicação interpreta como o registro de banco do usuário `admin`. O SuiteCRM processa esse resultado como um login de admin bem-sucedido, escalando os privilégios do atacante de usuário de diretório de baixo privilégio para Administrador do CRM.

### Encadeando os dois achados

Essas vulnerabilidades são exploráveis de forma independente, mas também podem ser encadeadas:

1. **Passo 1 (CVE-2026-33289):** usar o LDAP Injection para burlar a autenticação por completo, sem credenciais.
2. **Passo 2 (CVE-2026-33288):** se o bypass LDAP for mitigado, mas o SQL injection não (ou vice-versa), o SQLi ainda permite escalonamento de privilégios com credenciais de diretório de baixo privilégio.

A combinação produz dois caminhos de ataque distintos para o comprometimento total do CRM.

### Impacto

Um atacante com qualquer credencial LDAP válida — incluindo uma conta de serviço de baixo privilégio ou uma credencial de diretório vazada em um breach anterior — pode escalar até Administrador do CRM. Em ambientes corporativos, esse nível de acesso normalmente expõe todo o pipeline de clientes e negócios, comunicações internas e, potencialmente, integrações de API com outros sistemas internos.

O CVSS 8.8 reflete a necessidade de uma conta de rede de baixo privilégio como pré-condição, distinguindo-o do bypass LDAP não autenticado.

---

## Linha do tempo da divulgação responsável

| Data | Evento |
|------|-------|
| Pesquisa realizada | Laboratório conteinerizado, análise caixa-branca |
| Relatório inicial enviado | Equipe de Segurança do SuiteCRM via security policy |
| Reconhecimento do fornecedor | Responsivo — engajou prontamente |
| Patches lançados | Versões 7.15.1 e 8.9.3 |
| Divulgação pública | 2026-04-18 |
| Atribuição de CVE | CVE-2026-33288, CVE-2026-33289 |

A equipe de segurança do SuiteCRM conduziu esta divulgação de forma profissional e lançou patches em ambos os ramos de release suportados.

---

## Correção

### Para o LDAP Injection (CVE-2026-33289)
Sanitize todos os caracteres especiais de LDAP da entrada fornecida pelo usuário antes de construir as strings de filtro. A função `ldap_escape()` do PHP (disponível desde o PHP 5.6) faz isso corretamente:

```php
$safe_username = ldap_escape($username, "", LDAP_ESCAPE_FILTER);
$filter = "(&(objectClass=person)(uid={$safe_username}))";
```

### Para o SQL Injection (CVE-2026-33288)
Substitua a concatenação de strings nas queries de autenticação por prepared statements parametrizados (PDO ou MySQLi). Isso é inegociável para qualquer query que incorpore entrada controlada pelo usuário.

```php
// Vulnerable
$query = "SELECT * FROM users WHERE user_name = '$user_name'";

// Correct
$stmt = $pdo->prepare("SELECT * FROM users WHERE user_name = ?");
$stmt->execute([$user_name]);
```

### Princípio geral

Pontos de integração entre dois sistemas de autenticação diferentes (LDAP e SQL, neste caso) são áreas de alto risco porque cada sistema tem seu próprio conjunto de caracteres de injeção, e a lógica de sanitização escrita para um frequentemente não cobre o outro. Essas fronteiras merecem revisão de segurança dedicada durante o desenvolvimento.

---

## Principais lições

**Para desenvolvedores:** entrada que cruza uma fronteira de confiança precisa ser sanitizada para a sintaxe do sistema de destino — não só para o primeiro sistema que ela toca. Um nome de usuário sanitizado para saída HTML não está automaticamente seguro para filtros LDAP ou queries SQL.

**Para equipes de segurança:** audite todos os caminhos de código de autenticação, inclusive os de fallback e os legados. A vulnerabilidade na CVE-2026-33288 existia em um trecho de código que tratava um caso de borda (diretório + fallback de banco) e provavelmente recebeu menos escrutínio do que o fluxo de login principal.

**Para defensores:** se sua instância de SuiteCRM usa suporte a diretório, atualizar para 7.15.1 ou 8.9.3 é a única remediação. Não há configuração de contorno segura para essas vulnerabilidades em versões sem patch.

---

*Reportado sob divulgação responsável. Todos os testes realizados em ambiente de laboratório isolado. Nenhum sistema de produção foi acessado.*
