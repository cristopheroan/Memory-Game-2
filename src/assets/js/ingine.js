// ==================== VARIÁVEIS PRINCIPAIS ====================
const emojisBase = ['🐶','🐱','🦊','🐻','🐼','🐨','🐯','🦁','🐷','🐸','🐵','🐔'];
let emojis = [];
let openCards = [];
let canClick = true;
let moves = 0;
let timerInterval = null;
let seconds = 0;
let started = false;
let currentPlayer = null;

// ==================== ELEMENTOS ====================
const startScreen = document.getElementById('startScreen');
const gameContainer = document.getElementById('gameContainer');
const playerDisplay = document.getElementById('playerDisplay');
const resultsMenu = document.getElementById('resultsMenu');
const resultsList = document.getElementById('resultsList');

// ==================== FUNÇÃO EMBARALHAR ====================
function shuffle(array) {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

// ==================== INICIAR JOGO ====================
function startGame(level = 'medio') {
  const game = document.querySelector('.game');
  game.innerHTML = '';
  openCards = [];
  moves = 0;
  seconds = 0;
  started = false;
  clearInterval(timerInterval);
  canClick = true;

  const overlay = document.querySelector('.victory-overlay');
  if (overlay) overlay.remove();

  // Define número de pares por nível
  let pairs = 8;
  if (level === 'facil') pairs = 6;
  if (level === 'dificil') pairs = 10;

  emojis = shuffle([...emojisBase].slice(0, pairs).flatMap(e => [e, e]));

  // Ajusta tamanho do tabuleiro
  game.style.width = pairs <= 6 ? '430px' : pairs === 8 ? '430px' : '540px';
  game.style.height = game.style.width;

  emojis.forEach(emoji => {
    const box = document.createElement('div');
    box.className = 'item';
    box.innerHTML = emoji;
    box.addEventListener('click', handleClick);
    game.appendChild(box);
  });

  updateInfo();
}

// ==================== CRONÔMETRO ====================
function startTimer() {
  started = true;
  timerInterval = setInterval(() => {
    seconds++;
    updateInfo();
  }, 1000);
}

// ==================== ATUALIZA HUD ====================
function updateInfo() {
  document.getElementById('moves').textContent = moves;
  document.getElementById('timer').textContent = formatTime(seconds);
  playerDisplay.textContent = currentPlayer;
}

// ==================== FORMATAR TEMPO ====================
function formatTime(totalSeconds) {
  const min = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// ==================== CLIQUE NAS CARTAS ====================
function handleClick(e) {
  const card = e.target;
  if (!canClick || card.classList.contains('boxOpen') || card.classList.contains('boxMatch')) return;

  if (!started) startTimer();

  card.classList.add('boxOpen');
  openCards.push(card);

  if (openCards.length === 2) {
    canClick = false;
    moves++;
    updateInfo();
    setTimeout(checkMatch, 500);
  }
}

// ==================== VERIFICAR PAR ====================
function checkMatch() {
  const [card1, card2] = openCards;

  if (card1.innerHTML === card2.innerHTML) {
    card1.classList.add('boxMatch');
    card2.classList.add('boxMatch');
  } else {
    card1.classList.remove('boxOpen');
    card2.classList.remove('boxOpen');
  }

  openCards = [];
  canClick = true;

  if (document.querySelectorAll('.boxMatch').length === emojis.length) {
    clearInterval(timerInterval);
    setTimeout(() => {
      saveResult();
      showVictoryScreen();
      showVictoryAnimation();
    }, 400);
  }
}

// ==================== SALVAR RESULTADO ====================
function saveResult() {
  const results = JSON.parse(localStorage.getItem('results') || '[]');
  results.push({
    name: currentPlayer,
    moves,
    time: formatTime(seconds),
    date: new Date().toLocaleString('pt-BR')
  });
  localStorage.setItem('results', JSON.stringify(results));
  updateResultsMenu();
}

// ==================== MENU DE RESULTADOS ====================
function toggleMenu() {
  resultsMenu.classList.toggle('open');
  updateResultsMenu();
}

function updateResultsMenu() {
  const results = JSON.parse(localStorage.getItem('results') || '[]');
  resultsList.innerHTML = results.length
    ? results.map(r => `<li><strong>${r.name}</strong><br>${r.time} | ${r.moves} jogadas<br><small>${r.date}</small></li>`).join('')
    : '<li>Nenhum resultado ainda</li>';
}

function clearResults() {
  localStorage.removeItem('results');
  updateResultsMenu();
}

// ==================== TELA DE VITÓRIA ====================
function showVictoryScreen() {
  const overlay = document.createElement('div');
  overlay.classList.add('victory-overlay');
  overlay.innerHTML = `
    <div class="victory-box">
      <h2>🎉 Parabéns, ${currentPlayer}!</h2>
      <p>Você venceu o jogo!</p>
      <p><strong>Tempo:</strong> ${formatTime(seconds)}</p>
      <p><strong>Jogadas:</strong> ${moves}</p>
      <button id="play-again">Jogar novamente</button>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById('play-again').addEventListener('click', () => {
    document.querySelector('.victory-overlay').remove();
    showStartScreen(); // volta para a tela de início
  });
}

// ==================== ANIMAÇÃO DE VITÓRIA ====================
function showVictoryAnimation() {
  const container = document.createElement('div');
  container.classList.add('confetti-container');
  document.body.appendChild(container);

  for (let i = 0; i < 120; i++) {
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 60%)`;
    confetti.style.animationDelay = `${Math.random()}s`;
    confetti.style.width = `${6 + Math.random() * 6}px`;
    confetti.style.height = confetti.style.width;
    container.appendChild(confetti);
  }

  setTimeout(() => container.remove(), 5000);
}

// ==================== TELA INICIAL VISUAL ====================
document.getElementById('startBtn').addEventListener('click', () => {
  const name = document.getElementById('playerName').value.trim();
  const level = document.getElementById('levelSelect').value;

  if (!name) {
    alert("Digite o nome do jogador para começar!");
    return;
  }

  currentPlayer = name;
  startScreen.classList.add('hidden');
  gameContainer.classList.remove('hidden');

  startGame(level);
});

function showStartScreen() {
  gameContainer.classList.add('hidden');
  startScreen.classList.remove('hidden');
  document.getElementById('playerName').value = '';
}

// ==================== BOTÃO DE RESET ====================
function resetGame() {
  showStartScreen();
}

// Inicializa o menu de resultados
updateResultsMenu();
