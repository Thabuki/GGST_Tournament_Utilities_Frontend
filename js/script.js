// --------------------------------------------------------------------------------------
// GET: Função para obter a lista existente do servidor via requisição GET
// --------------------------------------------------------------------------------------

const getList = async () => {
  let url = 'http://127.0.0.1:5000/challenger';
  fetch(url, {
    method: 'get',
  })
    .then((response) => response.json())
    .then((data) => {
      data.challengers.forEach(item => insertList(
        item.id,
        item.handle,
        item.character_name || item.character,
        item.team,
        item.legal_name,
        item.legal_surname,
        item.age
      ))
    })
    .catch((error) => {
      console.error('Error:', error);
    });
}

// Chama a função para popular a lista ao carregar a página
getList()


// --------------------------------------------------------------------------------------
// POST: Função para colocar um item na lista do servidor via requisição POST
// --------------------------------------------------------------------------------------

async function postItem(handle, character, team, legal_name, legal_surname, age) {
  const formData = new FormData();
  formData.append('handle', handle);
  formData.append('character', character);
  formData.append('team', team);
  formData.append('legal_name', legal_name);
  formData.append('legal_surname', legal_surname);
  formData.append('age', age);

  const url = 'http://127.0.0.1:5000/challenger';
  try {
    const res = await fetch(url, { method: 'post', body: formData });
    if (!res.ok) throw new Error('Failed to create challenger');
    return await res.json();
  } catch (e) {
    console.error('Error:', e);
    alert('Failed to create challenger');
    return null;
  }
}


// --------------------------------------------------------------------------------------
// DELETE: Função para criar um botão close para cada item da lista
// --------------------------------------------------------------------------------------

const insertButton = (parent) => {
  let span = document.createElement("span");
  let txt = document.createTextNode("\u00D7");
  span.className = "close";
  span.appendChild(txt);
  parent.appendChild(span);
}


// --------------------------------------------------------------------------------------
// DELETE: Função para remover um item da lista de acordo com o click no botão close
// --------------------------------------------------------------------------------------

const removeElement = () => {
  let close = document.getElementsByClassName("close");
  let i;
  for (i = 0; i < close.length; i++) {
    close[i].onclick = function () {
      let div = this.parentElement.parentElement;
      const idEntry = div.getElementsByTagName('td')[0].innerHTML
      if (confirm("Are you sure?")) {
        deleteItem(idEntry) // Chama a função para deletar o item do servidor
          .then((response) => {
            if (!response.ok) throw new Error('Failed to delete entry');
            return response.json();
          })
          .then((response) => {
            console.log(response)
            div.remove()
            alert("Removed!")
          })
          .catch((e) => { alert(e.message) })
      }
    }
  }
}


// --------------------------------------------------------------------------------------
// DELETE: Função para deletar um item da lista do servidor via requisição DELETE
// --------------------------------------------------------------------------------------

const deleteItem = async (item) => {
  let url = 'http://127.0.0.1:5000/challenger?id=' + item;
  return fetch(url, {
    method: 'delete'
  })
}


// --------------------------------------------------------------------------------------
// POST: Função para adicionar um novo competidor, com handle, character, team, legal_name, legal_surname e age
// --------------------------------------------------------------------------------------

async function addEntry() {
  const handle = document.getElementById('newHandle').value.trim();
  const character = document.getElementById('newCharacter').value; // valor do select (chave estrangeira FK)
  const team = document.getElementById('newTeam').value.trim();
  const legalName = document.getElementById('newLegalName').value.trim();
  const legalSurname = document.getElementById('newLegalSurname').value.trim();
  const age = document.getElementById('newAge').value.trim();

  if (!handle || !character || !legalName || !legalSurname || !age) {
    alert('Fill all the required fields!');
    return;
  }
  if (isNaN(age) || age < 0) {
    alert('Age must be a valid positive number!');
    return;
  }
  if (team && team.length > 4) {
    alert('Team tag must be at most 4 characters.');
    return;
  }
  const created = await postItem(handle, character, team, legalName, legalSurname, age);
  if (created) {
    const c = created.challenger ? created.challenger : created;
    if (!c.id) {
      console.warn('POST /challenger response missing id. Full response:', created);
      return;
    }
    insertList(
      c.id,
      c.handle,
      c.character_name || c.character,
      c.team,
      c.legal_name || c.legalName || '',
      c.legal_surname || c.legalSurname || '',
      c.age
    );
    alert('Challenger added!');
  } else {
    console.warn('No challenger object returned from POST.');
  }
}


// --------------------------------------------------------------------------------------
// GET: Função para inserir competidores na lista apresentada
// --------------------------------------------------------------------------------------

const insertList = (id, handle, character, team, legalName, legalSurname, age) => {
  // Substitui time vazio/nulo por "(no team)", caso contrário envolve em colchetes [TEAM]
  if (!team || team.trim() === '') {
    team = "(no team)";
  } else {
    const cleanTeam = team.trim().replace(/^\[|\]$/g, ''); // avoid double wrapping
    team = `[${cleanTeam}]`;
  }
  var item = [id, handle, character, team, legalName, legalSurname, age]
  var table = document.getElementById('entryTable');
  var row = table.insertRow();

  for (var i = 0; i < item.length; i++) {
    var cel = row.insertCell(i);
    cel.textContent = item[i];
  }
  insertButton(row.insertCell(-1))
  document.getElementById("newHandle").value = "";
  document.getElementById("newCharacter").selectedIndex = 0;
  document.getElementById("newTeam").value = "";
  document.getElementById("newLegalName").value = "";
  document.getElementById("newLegalSurname").value = "";
  document.getElementById("newAge").value = "";

  removeElement() // Achei esse jeito muito estranho de se fazer
}


// --------------------------------------------------------------------------------------
// PATCH: Função para atualizar um item da lista do servidor via requisição PATCH, de acordo com o ID fornecido
// --------------------------------------------------------------------------------------

async function updateEntry() {
  const id = document.getElementById('getId').value.trim();
  const handle = document.getElementById('updateHandle').value.trim();
  const character = document.getElementById('updateCharacter').value; // valor do select
  const team = document.getElementById('updateTeam').value.trim();
  const legalName = document.getElementById('updateLegalName').value.trim();
  const legalSurname = document.getElementById('updateLegalSurname').value.trim();
  const age = document.getElementById('updateAge').value.trim();
  const clearTeam = document.getElementById('clearTeamChk') ? document.getElementById('clearTeamChk').checked : false;

  if (isNaN(age) || age < 0) {
    alert('Age must be a valid positive number!');
    return;
  }
  if (team && team.length > 4) {
    alert('Team tag must be at most 4 characters.');
    return;
  }
  const updated = await patchItemById(id, handle, character, team, legalName, legalSurname, age, clearTeam);
  if (updated) {
    const c = updated.challenger ? updated.challenger : updated;
    if (!c.id) {
      console.warn('POST /challenger response missing id. Full response:', updated);
      return;
    }
    // Refresh the table immediately so the user sees the change without a manual reload
    refreshChallengerTable();
    alert('Challenger updated!');
  } else {
    console.warn('No challenger object returned from POST.');
  }
}

// Reobtém a lista de competidores e reconstrói a tabela (mantém o cabeçalho)
function refreshChallengerTable() {
  const table = document.getElementById('entryTable');
  if (!table) return;
  // Remove todas as linhas, exceto a linha de cabeçalho (index 0)
  while (table.rows.length > 1) {
    table.deleteRow(1);
  }
  getList();
}


// --------------------------------------------------------------------------------------
// PATCH: Função para atualizar um item da lista do servidor via requisição PATCH, ancorada pelo target_id
// --------------------------------------------------------------------------------------

async function patchItemById(id, handle, character, team, legalName, legalSurname, age, clearTeam) {
  if (!id) {
    alert('Provide a Target ID to update.');
    return null;
  }
  const formData = new FormData();
  formData.append('target_id', id); // campo âncora esperado pelo backend
  if (handle) formData.append('handle', handle);
  if (character) formData.append('character', character);
  if (clearTeam) {
    formData.append('clear_team', 'true');
  } else if (team) {
    formData.append('team', team);
  }
  if (legalName) formData.append('legal_name', legalName);
  if (legalSurname) formData.append('legal_surname', legalSurname);
  if (age) formData.append('age', age);

  try {
    const res = await fetch('http://127.0.0.1:5000/challenger', { method: 'PATCH', body: formData });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error('PATCH failed: ' + errText);
    }
    return await res.json();
  } catch (e) {
    console.error('Error patching challenger:', e);
    alert('Failed to patch challenger');
    return null;
  }
}


// --------------------------------------------------------------------------------------
// GET: Função para popular os cards de personagens a partir do banco de dados
// --------------------------------------------------------------------------------------

async function populateCharacterCards() {
  const url = 'http://127.0.0.1:5000/character'; // Ajuste o endpoint conforme o seu backend
  try {
    const response = await fetch(url);
    const data = await response.json();
  // Primeiro popular os selects (dropdowns) com os nomes dos personagens
    populateCharacterSelects(data.characters);
    const grid = document.querySelector('.card-grid');
    grid.innerHTML = '';
    data.characters.forEach(char => {
      const card = document.createElement('div');
      card.className = 'character-card';
  // Miniatura: img/thumbnails/{character_id}.jpg
      const img = document.createElement('img');
      img.className = 'character-thumbnail';
      img.src = `img/thumbnails/${char.character_id}.jpg`;
      img.alt = char.display_name;
      card.appendChild(img);
      card.appendChild(document.createElement('br'));
  // Nome
      const name = document.createElement('span');
      name.textContent = char.display_name;
      card.appendChild(name);
      card.appendChild(document.createElement('br'));
  // Estilo de luta
      const style = document.createElement('span');
      style.className = 'fighting-style';
      style.textContent = char.fighting_style;
      card.appendChild(style);
      grid.appendChild(card);
    });
  } catch (error) {
    console.error('Error populating character cards:', error);
  }
}

// Chamar a função quando o DOM estiver pronto (script no final, então já está pronto)
populateCharacterCards();

// --------------------------------------------------------------------------------------
// EXTRA: Popular selects de personagem (novo e update) com nomes e valores (PK id)
// --------------------------------------------------------------------------------------

function populateCharacterSelects(characters) {
  const newSel = document.getElementById('newCharacter');
  const updSel = document.getElementById('updateCharacter');
  if (!newSel || !updSel) return;

  // Limpa (mantendo primeira option placeholder)
  while (newSel.options.length > 1) newSel.remove(1);
  while (updSel.options.length > 1) updSel.remove(1);

  characters.forEach(c => {
    const opt1 = document.createElement('option');
    opt1.value = c.id; // backend PK used as FK
    opt1.textContent = c.display_name;
    newSel.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = c.id;
    opt2.textContent = c.display_name;
    updSel.appendChild(opt2);
  });
}


// --------------------------------------------------------------------------------------
// EXTRA: Geração de Torneio Round Robin
// --------------------------------------------------------------------------------------

// Utilitário: embaralhar array
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Buscar competidores (retorna um array de objetos de competidor)
async function fetchChallengers() {
  const url = 'http://127.0.0.1:5000/challenger';
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch challengers');
  const data = await res.json();
  return data.challengers || [];
}

// ---------------- Estado do Round Robin ----------------
// tournamentState = {
//   phase: 'main' | 'tiebreaker' | 'finished',
//   rounds: [ { round: n, matches:[{p1,p2,winner,bye}] } ],
//   standings: { id:{ player, wins, losses } },
//   tiebreakerCount: number,          // quantas séries de tiebreakers já ocorreram
//   champions: null | [playerObjs]    // definido quando fase 'finished' com co-campeões
// }
let tournamentState = null;
// Dummy slot para número ímpar de jogadores
const BYE_SLOT = { id: -1, handle: 'W.O.', character: '', team: '', legal_name: '', legal_surname: '', age: null, _dummy: true };

function generateRoundRobinRounds(players) {
  const list = players.slice();
  // Adiciona um slot W.O. caso a contagem seja ímpar (algoritmo exige quantidade par)
  if (list.length % 2 === 1) list.push(BYE_SLOT);
  const n = list.length;
  if (n < 2) return [];
  const rounds = [];
  // Opcionalmente embaralha para randomizar a ordem inicial
  shuffle(list);
  const totalRounds = n - 1; // com slot W.O. adicionado se necessário
  for (let r = 0; r < totalRounds; r++) {
    const matches = [];
    for (let i = 0; i < n / 2; i++) {
      const p1 = list[i];
      const p2 = list[n - 1 - i];
      if (p1 === BYE_SLOT || p2 === BYE_SLOT) {
  // Concede vitória por W.O. ao jogador não-W.O. (comum em somatórias); não clicável
        const real = p1 === BYE_SLOT ? p2 : p1;
        matches.push({ p1, p2, winner: real, bye: true });
      } else {
        matches.push({ p1, p2, winner: null, bye: false });
      }
    }
    rounds.push({ round: r + 1, matches });
    // Método circular de rotação exceto após a última rodada
    if (r < totalRounds - 1) {
      const fixed = list[0];
      const rest = list.slice(1);
      rest.unshift(rest.pop()); // rotate right
      list.splice(0, list.length, fixed, ...rest);
    }
  }
  return rounds;
}

function computeStandings() {
  if (!tournamentState) return;
  const standings = {}; // id -> { player, wins, losses }
  tournamentState.rounds.forEach(r => {
    r.matches.forEach(m => {
      const { p1, p2, winner } = m;
  // Ignora o slot W.O. como entidade de jogador
      [p1, p2].forEach(p => {
        if (!p || p._dummy) return;
        if (!standings[p.id]) standings[p.id] = { player: p, wins: 0, losses: 0 };
      });
      if (winner && !winner._dummy && p1 && p2 && !m.bye) {
  // Resultado normal de partida
        standings[winner.id].wins += 1;
        const loser = winner === p1 ? p2 : p1;
        if (loser && !loser._dummy) standings[loser.id].losses += 1;
      }
    });
  });
  tournamentState.standings = standings;
}

function getOrderedStandings() {
  if (!tournamentState || !tournamentState.standings) return [];
  return Object.values(tournamentState.standings)
    .sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.player.handle.localeCompare(b.player.handle));
}

// Retorna um array de entradas empatadas em 1º lugar (mesma campanha da primeira linha)
function getTopTieGroup(orderedStandings) {
  if (!orderedStandings || orderedStandings.length < 2) return [];
  const top = orderedStandings[0];
  const group = orderedStandings.filter(s => s.wins === top.wins && s.losses === top.losses);
  return group.length > 1 ? group : [];
}

function allMatchesHaveResults() {
  if (!tournamentState) return false;
  return tournamentState.rounds.every(r => r.matches.every(m => m.winner));
}

function onSelectWinner(roundIndex, matchIndex, player) {
  const round = tournamentState.rounds[roundIndex];
  const match = round.matches[matchIndex];
  if (match.bye) return; // não interativo (partida W.O.)
  if (match.winner && match.winner === player) {
    match.winner = null;
  } else {
    match.winner = player;
  }
  computeStandings();
  renderRoundRobin();
}

function renderRoundRobin() {
  const bracketRoot = document.getElementById('bracket');
  const info = document.getElementById('tournamentInfo');
  bracketRoot.innerHTML = '';
  info.innerHTML = '';
  if (!tournamentState || !tournamentState.rounds.length) {
    info.textContent = 'No tournament generated.';
    return;
  }

  // Informações da fase
  if (tournamentState.phase === 'tiebreaker') {
    const phase = document.createElement('div');
    phase.style.marginBottom = '8px';
    phase.textContent = 'Tiebreaker Round Robin (1st place)';
    info.appendChild(phase);
  }

  tournamentState.rounds.forEach((r, rIdx) => {
    const col = document.createElement('div');
    col.className = 'round-column';
    const title = document.createElement('h3');
    title.textContent = `Round ${r.round}`;
    col.appendChild(title);
    r.matches.forEach((match, mIdx) => {
      const card = document.createElement('div');
      card.className = 'match-card';
  if (match.bye) card.classList.add('wo');

      const makePlayerDiv = (p) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'player';
        if (!p) { wrapper.textContent = '—'; return wrapper; }
  if (p._dummy) wrapper.classList.add('wo-slot');
        let teamLabel = '';
        if (p.team && p.team.trim() !== '') {
          const cleanTeam = p.team.trim().replace(/^[\[]|[\]]$/g, '');
          teamLabel = `[${cleanTeam}] `;
        }
        const handleSpan = document.createElement('span');
        handleSpan.className = 'player-handle';
        handleSpan.textContent = `${teamLabel}${p.handle}`;
        wrapper.appendChild(handleSpan);
        const charSpan = document.createElement('span');
        charSpan.className = 'player-character';
        // Prefere o nome do personagem fornecido pelo backend se houver
        charSpan.textContent = p.character_name || p.character || '';
        wrapper.appendChild(charSpan);
        if (!match.bye && !p._dummy) {
          wrapper.classList.add('clickable');
          if (match.winner && match.winner === p) wrapper.classList.add('selected-winner');
          wrapper.addEventListener('click', () => onSelectWinner(rIdx, mIdx, p));
        }
        return wrapper;
      };

      card.appendChild(makePlayerDiv(match.p1));
      const vs = document.createElement('div');
      vs.className = 'vs';
      vs.textContent = 'vs';
      card.appendChild(vs);
      card.appendChild(makePlayerDiv(match.p2));
      const win = document.createElement('div');
      win.className = 'winner';
      win.textContent = match.winner ? `Winner: ${match.winner.handle}` : '';
      card.appendChild(win);
      col.appendChild(card);
    });
    bracketRoot.appendChild(col);
  });

  // Seção de classificação (standings)
  computeStandings();
  const standings = getOrderedStandings();
  if (standings.length) {
    const table = document.createElement('table');
    table.className = 'standings-table';
    const header = document.createElement('tr');
    ['Pos', 'Challenger', 'Wins', 'Losses'].forEach(h => {
      const th = document.createElement('th'); th.textContent = h; header.appendChild(th);
    });
    table.appendChild(header);
    standings.forEach((row, idx) => {
  // Calcula o ranking com empates compartilhando a mesma posição.
  // Usamos o ranking de competição padrão (1,1,3): jogadores com (wins, losses) idênticos
  // Compartilham a posição; a próxima posição distinta é igual ao total já processado + 1.
      if (!table._rankingContext) {
        table._rankingContext = {
          lastWins: null,
          lastLosses: null,
          rank: 0,
          processed: 0
        };
      }
      const ctx = table._rankingContext;
      ctx.processed += 1;
      if (row.wins !== ctx.lastWins || row.losses !== ctx.lastLosses) {
  ctx.rank = ctx.processed; // novo registro distinto -> nova posição = total processado
        ctx.lastWins = row.wins;
        ctx.lastLosses = row.losses;
      }
      const tr = document.createElement('tr');
  // Mostra o time (se houver) antes do handle, similar aos cards de partida
      let displayHandle = row.player.handle;
      if (row.player.team && row.player.team.trim() !== '') {
        const cleanTeam = row.player.team.trim().replace(/^[\[]|[\]]$/g, '');
        displayHandle = `[${cleanTeam}] ${displayHandle}`;
      }
      const cells = [ctx.rank, displayHandle, row.wins, row.losses];
      cells.forEach(val => { const td = document.createElement('td'); td.textContent = val; tr.appendChild(td); });
      table.appendChild(tr);
    });
    info.appendChild(table);

  // Quando todas as partidas terminarem
    if (allMatchesHaveResults() && standings.length) {
      // Se fase finalizada com co-campeões
      if (tournamentState.phase === 'finished' && Array.isArray(tournamentState.champions) && tournamentState.champions.length) {
        const names = tournamentState.champions.map(p => p.handle).join(', ');
        const champDiv = document.createElement('div');
        champDiv.className = 'champion-banner';
        champDiv.textContent = `Co-Champions: ${names}`;
        info.appendChild(champDiv);
        return;
      }

      const tieGroup = getTopTieGroup(standings);
      // Fase principal: oferece primeiro tiebreaker
      if (tieGroup.length > 1 && tournamentState.phase === 'main') {
        const note = document.createElement('div');
        note.style.marginTop = '8px';
        note.textContent = `Tie for 1st detected among ${tieGroup.length} players. Start a tiebreaker round robin?`;
        const btn = document.createElement('button');
        btn.style.marginLeft = '8px';
        btn.textContent = 'Start Tiebreaker';
        btn.addEventListener('click', () => startTiebreaker(tieGroup.map(s => s.player)));
        note.appendChild(btn);
        info.appendChild(note);
        return;
      }

      // Fase tiebreaker e ainda há empate
      if (tieGroup.length > 1 && tournamentState.phase === 'tiebreaker') {
        const note = document.createElement('div');
        note.style.marginTop = '8px';
        note.textContent = `Tie persists after Tiebreaker #${tournamentState.tiebreakerCount} among ${tieGroup.length} players.`;
        const againBtn = document.createElement('button');
        againBtn.style.marginLeft = '8px';
        againBtn.textContent = 'Another Tiebreaker';
        againBtn.addEventListener('click', () => startAnotherTiebreaker(tieGroup.map(s => s.player)));
        const coBtn = document.createElement('button');
        coBtn.style.marginLeft = '8px';
        coBtn.textContent = 'Declare Co-Champions';
        coBtn.addEventListener('click', () => declareCoChampions(tieGroup.map(s => s.player)));
        note.appendChild(againBtn);
        note.appendChild(coBtn);
        info.appendChild(note);
        return;
      }

      // Caso sem empate ou tiebreaker resolveu
      const champ = standings[0];
      const champDiv = document.createElement('div');
      champDiv.className = 'champion-banner';
      if (tournamentState.phase === 'tiebreaker') {
        champDiv.textContent = `Champion (TB#${tournamentState.tiebreakerCount}): ${champ.player.handle} (${champ.wins} wins)`;
      } else {
        champDiv.textContent = `Champion: ${champ.player.handle} (${champ.wins} wins)`;
      }
      info.appendChild(champDiv);
    }
  }
}

// Iniciar um Round Robin de desempate entre os empatados pelo 1º
function startTiebreaker(players) {
  if (!players || players.length < 2) return;
  const rounds = generateRoundRobinRounds(players);
  tournamentState = { phase: 'tiebreaker', rounds, standings: {}, tiebreakerCount: 1, champions: null };
  computeStandings();
  renderRoundRobin();
}

function startAnotherTiebreaker(players) {
  if (!players || players.length < 2 || !tournamentState) return;
  const current = tournamentState.tiebreakerCount || 1;
  const count = current + 1;
  const rounds = generateRoundRobinRounds(players);
  tournamentState = { phase: 'tiebreaker', rounds, standings: {}, tiebreakerCount: count, champions: null };
  computeStandings();
  renderRoundRobin();
}

function declareCoChampions(players) {
  if (!players || players.length < 2 || !tournamentState) return;
  tournamentState.champions = players;
  tournamentState.phase = 'finished';
  renderRoundRobin();
}

async function generateTournament() {
  try {
    const challengers = await fetchChallengers();
    if (challengers.length < 2) {
      tournamentState = null;
      renderRoundRobin();
      const info = document.getElementById('tournamentInfo');
      info.textContent = challengers.length === 1 ? `Only one challenger: ${challengers[0].handle} (no matches).` : 'No challengers registered.';
      return;
    }
    const rounds = generateRoundRobinRounds(challengers);
  tournamentState = { phase: 'main', rounds, standings: {}, tiebreakerCount: 0, champions: null };
    computeStandings();
    renderRoundRobin();
  } catch (e) {
    console.error(e);
    const info = document.getElementById('tournamentInfo');
    if (info) info.textContent = 'Error generating tournament.';
  }
}

// Listeners de eventos (após o DOM carregar) — como o script está no fim, o DOM já existe
const genBtn = document.getElementById('generateTournamentBtn');
if (genBtn) genBtn.addEventListener('click', generateTournament);
const clearBtn = document.getElementById('clearTournamentBtn');
if (clearBtn) clearBtn.addEventListener('click', clearTournament);

// Limpar o estado do torneio e a UI
function clearTournament() {
  tournamentState = null;
  const bracketRoot = document.getElementById('bracket');
  const info = document.getElementById('tournamentInfo');
  if (bracketRoot) bracketRoot.innerHTML = '';
  if (info) info.textContent = '';
}