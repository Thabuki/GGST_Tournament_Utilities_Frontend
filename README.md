# GGST Tournament Utilities — Frontend

Interface web (HTML/CSS/JS puro) para consumir a API Flask do backend e oferecer utilidades para organização de torneios de Guilty Gear -Strive-. Este projeto corresponde à parte de Frontend de um MVP desenvolvido para o curso “Engenharia de Software — Sprint: Desenvolvimento Full Stack Básico” da PUC-Rio.

## Visão geral

Este frontend conversa com a API em <http://127.0.0.1:5000/> e fornece:

- Listagem de competidores (Challengers) com remoção via botão.
- Cadastro de competidor com seleção de personagem por dropdown (nomes vêm do backend).
- Edição de competidor por ID, com recarregamento automático da tabela após o PATCH.
- Cards de personagens (nome, estilo de luta e thumbnail) a partir dos dados do backend.
- Organizador de torneio Round Robin (multi-fase) com: geração de rodadas (inclui W.O.), seleção de vencedores clicável, ranking de competição (1,1,3), múltiplas séries de desempate e opção de co-campeões.

## Pré-requisitos

- Backend em execução conforme o README em `Backend/README.md`.
- Recomenda-se popular os personagens antes (script `Backend/character_populate_test_script.py`).

## Como executar o Frontend

1. Com o backend ativo em <http://127.0.0.1:5000/>,
2. Abra o arquivo `Frontend/index.html` diretamente no navegador (duplo clique).

## Funcionalidades detalhadas

### CRUD de competidores

- Tabela “Registered Challengers” com botão de exclusão por linha.
- Formulário “Add a New Challenger”:
  - Handle, Character (dropdown), Team (opcional, 4 caracteres), Nome, Sobrenome e Idade.
  - O campo Character lista os nomes vindos do endpoint `/character`.
- Formulário “Edit Challenger by ID”:
  - Informe o ID e atualize os campos desejados.
  - A tabela é atualizada automaticamente após sucesso no PATCH.
  - Exibição do time segue o formato `[TEAM]` ou `(no team)` quando vazio.

### Cards de personagens

- Card grid com nome, estilo de luta e thumbnails de cada um dos personagens do jogo.
- Thumbnails são lidas de `Frontend/img/thumbnails/{character_id}.jpg`.
- Os dados vêm do endpoint `/character` do backend.

### Torneio Round Robin

- Geração automática das rodadas (slot W.O. se número ímpar de jogadores).
- Partidas com W.O.: vitória automática para o oponente; não clicáveis.
- Seleção de vencedor por clique (toggle) enquanto não finalizado.
- Ranking: vitórias/derrotas + ranking de competição (1,1,3) para empates; ordenação secundária por derrotas e handle.
- Exibição de time: `[TAG] Handle`; vazio mostra `(no team)`; evita colchetes duplicados.
- Desempate para 1º lugar:
  1. Empate detectado ao fim da fase principal -> gera round robin de desempate.
  2. Persistindo empate -> opções "Outro Desempate" (ilimitado) ou "Declarar Co-Campeões".
  3. Usuário decide quando encerrar (sem limite artificial de séries).
- Banner:
  - Campeão: `Campeão: NOME (X vitórias)`
  - Co-campeões: `Co-Campeões: Nome1, Nome2, ...`
- Observação: estado é apenas em memória; recarregar a página limpa o torneio.

## Estrutura dos arquivos

- `index.html`: página principal.
- `css/style.css`: estilos.
- `js/script.js`: lógica de CRUD, torneio, integração com API e UX.
- `img/`: imagens gerais.
- `img/thumbnails/`: thumbnails dos 32 personagens, nomeadas por `character_id`.

## Notas para o MVP

- O campo de idade não possui limites além de ser uma integer.
- A interface padrão não inclui o controle de limpar time, então não é possível remover um time de um competidor pelo Frontend.
- O controle visual para limpar o time foi removido porque quebrava o layout; resolvi deixar assim, já que já estava meio fora do escopo do projeto.
- A parte do Round Robin foi em boa parte assistida por IA e adicionada para explorar o recurso e por mera diversão.
