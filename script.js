const questionSets = {
  havo_vwo: [
    {
      text: "Wat is 48 + 37?",
      options: ["75", "85", "86", "95"],
      answer: "85"
    },
    {
      text: "Wat is 9 × 7?",
      options: ["56", "63", "72", "79"],
      answer: "63"
    },
    {
      text: "Wat is 144 ÷ 12?",
      options: ["10", "11", "12", "14"],
      answer: "12"
    },
    {
      text: "Welke breuk is gelijk aan 0,5?",
      options: ["1/4", "1/3", "1/2", "3/4"],
      answer: "1/2"
    },
    {
      text: "Een broodje kost € 2,40. Je koopt er twee en betaalt met € 5. Hoeveel krijg je terug?",
      options: ["€ 0,20", "€ 0,40", "€ 1,20", "€ 2,60"],
      answer: "€ 0,20"
    },
    {
      text: "Wat is de omtrek van een rechthoek van 8 cm bij 3 cm?",
      options: ["11 cm", "22 cm", "24 cm", "48 cm"],
      answer: "22 cm"
    },
    {
      text: "Welke breuk is het grootst?",
      options: ["1/2", "2/3", "3/8", "1/4"],
      answer: "2/3"
    },
    {
      text: "Een klas heeft 24 leerlingen. Een kwart is afwezig. Hoeveel leerlingen zijn er aanwezig?",
      options: ["6", "16", "18", "20"],
      answer: "18"
    },
    {
      text: "Wat is 3,6 + 2,75?",
      options: ["5,35", "6,25", "6,35", "6,45"],
      answer: "6,35"
    },
    {
      text: "Het is nu 14:35 uur. Hoe laat is het over 50 minuten?",
      options: ["15:15 uur", "15:25 uur", "15:35 uur", "16:25 uur"],
      answer: "15:25 uur"
    }
  ],
  mavo_havo: [
    {
      text: "Wat is 24 + 15?",
      options: ["29", "39", "41", "49"],
      answer: "39"
    },
    {
      text: "Wat is 8 × 4?",
      options: ["24", "28", "32", "36"],
      answer: "32"
    },
    {
      text: "Wat is 36 ÷ 6?",
      options: ["5", "6", "7", "8"],
      answer: "6"
    },
    {
      text: "Welke breuk is gelijk aan 0,5?",
      options: ["1/4", "1/2", "2/3", "3/4"],
      answer: "1/2"
    },
    {
      text: "Een kaartje kost € 3. Je betaalt met € 10. Hoeveel krijg je terug?",
      options: ["€ 3", "€ 6", "€ 7", "€ 13"],
      answer: "€ 7"
    },
    {
      text: "Wat is de omtrek van een rechthoek van 5 cm bij 2 cm?",
      options: ["7 cm", "10 cm", "14 cm", "20 cm"],
      answer: "14 cm"
    },
    {
      text: "Welk getal komt hierna: 2, 4, 6, ...?",
      options: ["7", "8", "9", "10"],
      answer: "8"
    },
    {
      text: "Wat is de helft van 18?",
      options: ["8", "9", "10", "12"],
      answer: "9"
    },
    {
      text: "Wat is 2,5 + 1,5?",
      options: ["3", "3,5", "4", "4,5"],
      answer: "4"
    },
    {
      text: "Het is 11:50 uur. Hoe laat is het over 10 minuten?",
      options: ["11:55 uur", "12:00 uur", "12:10 uur", "12:50 uur"],
      answer: "12:00 uur"
    }
  ]
};
const testTypeNames = {
  havo_vwo: "Havo/VWO",
  mavo_havo: "Mavo/Havo"
};

const gameHighscoreKey = "brugklas-sterrenvanger-highscore";
const supabaseConfig = window.SUPABASE_CONFIG || { url: "", anonKey: "" };
const introPanel = document.querySelector(".intro");
const testPanel = document.querySelector("#test-panel");
const resultPanel = document.querySelector("#result-panel");
const gamePanel = document.querySelector("#game-panel");
const questionContainer = document.querySelector("#questions");
const quizForm = document.querySelector("#quiz-form");
const testTimer = document.querySelector("#test-timer");
const liveScore = document.querySelector("#live-score");
const gameCanvas = document.querySelector("#game-canvas");
const gameContext = gameCanvas.getContext("2d");
const gameFeedback = document.querySelector("#game-feedback");
const scoreboardLists = {
  havo_vwo: document.querySelector("#scoreboard-havo-vwo"),
  mavo_havo: document.querySelector("#scoreboard-mavo-havo")
};
const scoreboardStatus = document.querySelector("#scoreboard-status");
const scoreSubmitForm = document.querySelector("#score-submit-form");
const scoreSubmitStatus = document.querySelector("#score-submit-status");
const scoreSubmitButton = document.querySelector("#score-submit-button");
const gameObjects = [];
const gameKeys = new Set();
const backgroundStars = Array.from({ length: 60 }, () => ({
  x: Math.random() * gameCanvas.width,
  y: Math.random() * gameCanvas.height,
  radius: Math.random() * 1.6 + 0.5
}));

let testInterval;
let gameFrameId;
let gameScore = 0;
let gameSecondsRemaining = 300;
let gameActive = false;
let gameLastFrame = 0;
let gameSpawnClock = 0;
let gameLives = 3;
let gameInvulnerability = 0;
let gamePlayer = { x: gameCanvas.width / 2, y: gameCanvas.height - 44, width: 82, height: 28 };
let gamePointerX = null;
let currentQuizScore = 0;
let scoreboardLoading = false;
let activeTestType = "havo_vwo";
let activeQuestions = questionSets[activeTestType];

function getHighscore(key) {
  const score = Number(localStorage.getItem(key));
  return Number.isFinite(score) && score > 0 ? score : 0;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function isScoreboardConfigured() {
  return Boolean(
    typeof supabaseConfig.url === "string"
    && supabaseConfig.url.trim()
    && typeof supabaseConfig.anonKey === "string"
    && supabaseConfig.anonKey.trim()
  );
}

function renderScoreboard(testType, scores) {
  const list = scoreboardLists[testType];
  list.replaceChildren();

  scores.forEach((entry) => {
    const item = document.createElement("li");
    const row = document.createElement("div");
    const nickname = document.createElement("span");
    const score = document.createElement("strong");

    row.className = "scoreboard-entry";
    nickname.textContent = entry.nickname;
    score.textContent = `${entry.score} / 10`;
    row.append(nickname, score);
    item.append(row);
    list.append(item);
  });
}

async function loadScoreboard() {
  if (!isScoreboardConfigured()) {
    scoreboardStatus.textContent = "Nog niet gekoppeld: vul de Supabase-URL en openbare sleutel in supabase-config.js en voer supabase-setup.sql uit.";
    return;
  }
  if (scoreboardLoading) {
    return;
  }

  scoreboardLoading = true;
  scoreboardStatus.textContent = "Scorebord wordt geladen...";
  try {
    const baseUrl = supabaseConfig.url.replace(/\/+$/, "");
    const scoreResults = await Promise.all(Object.keys(scoreboardLists).map(async (testType) => {
      const url = `${baseUrl}/rest/v1/quiz_scores?test_type=eq.${testType}&select=nickname,score&order=score.desc,created_at.asc&limit=10`;
      const response = await fetch(url, {
        headers: {
          apikey: supabaseConfig.anonKey,
          Authorization: `Bearer ${supabaseConfig.anonKey}`
        }
      });
      if (!response.ok) {
        throw new Error(`Scorebord ophalen mislukt (${response.status}).`);
      }

      const scores = await response.json();
      if (!Array.isArray(scores)) {
        throw new Error("De database gaf geen geldige scorelijst terug.");
      }
      return { testType, scores };
    }));

    scoreResults.forEach(({ testType, scores }) => renderScoreboard(testType, scores));
    const hasScores = scoreResults.some(({ scores }) => scores.length > 0);
    scoreboardStatus.textContent = hasScores
      ? "De hoogste 10 scores per toets."
      : "Er zijn nog geen scores. Wees de eerste!";
  } catch (error) {
    console.error("Het gedeelde scorebord kon niet worden geladen.", error);
    scoreboardStatus.textContent = "Scorebord laden is niet gelukt. Controleer de Supabase-configuratie en database-instellingen.";
  } finally {
    scoreboardLoading = false;
  }
}

async function submitQuizScore(event) {
  event.preventDefault();
  if (!isScoreboardConfigured()) {
    scoreSubmitStatus.textContent = "Het scorebord is nog niet gekoppeld aan Supabase.";
    return;
  }

  const nickname = document.querySelector("#score-nickname").value.trim();
  if (nickname.length < 2 || nickname.length > 20) {
    scoreSubmitStatus.textContent = "Kies een bijnaam van 2 tot en met 20 tekens.";
    return;
  }

  scoreSubmitButton.disabled = true;
  scoreSubmitStatus.textContent = "Je score wordt opgeslagen...";
  try {
    const url = `${supabaseConfig.url.replace(/\/+$/, "")}/rest/v1/quiz_scores`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        apikey: supabaseConfig.anonKey,
        Authorization: `Bearer ${supabaseConfig.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({ nickname, score: currentQuizScore, test_type: activeTestType })
    });
    if (!response.ok) {
      throw new Error(`Score opslaan mislukt (${response.status}).`);
    }

    scoreSubmitStatus.textContent = "Je score staat op het gedeelde scorebord!";
    document.querySelector("#score-nickname").disabled = true;
    await loadScoreboard();
  } catch (error) {
    console.error("Je score kon niet worden opgeslagen.", error);
    scoreSubmitStatus.textContent = "Opslaan is niet gelukt. Controleer je verbinding en probeer het opnieuw.";
    scoreSubmitButton.disabled = false;
  }
}

function renderQuestions() {
  questionContainer.innerHTML = activeQuestions.map((question, questionIndex) => `
    <fieldset class="question">
      <legend>${questionIndex + 1}. ${question.text}</legend>
      ${question.options.map((option, optionIndex) => `
        <label class="answer-option">
          <input type="radio" name="question-${questionIndex}" value="${option}" id="question-${questionIndex}-${optionIndex}">
          <span>${option}</span>
        </label>
      `).join("")}
    </fieldset>
  `).join("");
}

function countAnsweredQuestions() {
  return activeQuestions.reduce((count, question, index) => {
    return count + (quizForm.querySelector(`input[name="question-${index}"]:checked`) ? 1 : 0);
  }, 0);
}

function updateAnsweredCount() {
  liveScore.textContent = `Ingevuld ${countAnsweredQuestions()} / ${activeQuestions.length}`;
}

function startTest(testType) {
  activeTestType = testType || activeTestType;
  activeQuestions = questionSets[activeTestType];
  introPanel.classList.add("hidden");
  resultPanel.classList.add("hidden");
  gamePanel.classList.add("hidden");
  testPanel.classList.remove("hidden");
  document.querySelector("#test-title").textContent = `${testTypeNames[activeTestType]}-toets`;
  document.querySelector("#test-eyebrow").textContent = `${testTypeNames[activeTestType]} · 10 vragen`;
  renderQuestions();
  testTimer.textContent = "15:00";
  liveScore.textContent = `Ingevuld 0 / ${activeQuestions.length}`;
  let secondsRemaining = 900;

  clearInterval(testInterval);
  testInterval = setInterval(() => {
    secondsRemaining -= 1;
    testTimer.textContent = formatTime(secondsRemaining);
    if (secondsRemaining <= 0) {
      finishTest(true);
    }
  }, 1000);
}

function finishTest(timeExpired) {
  if (testPanel.classList.contains("hidden")) {
    return;
  }

  clearInterval(testInterval);
  const score = activeQuestions.reduce((total, question, index) => {
    const selected = quizForm.querySelector(`input[name="question-${index}"]:checked`);
    return total + (selected && selected.value === question.answer ? 1 : 0);
  }, 0);
  currentQuizScore = score;
  const quizHighscoreKey = `brugklas-rekentoets-${activeTestType}-highscore`;
  const previousHighscore = Math.max(
    getHighscore(quizHighscoreKey),
    activeTestType === "havo_vwo" ? getHighscore("brugklas-rekentoets-highscore") : 0
  );
  const highscore = Math.max(score, previousHighscore);
  localStorage.setItem(quizHighscoreKey, String(highscore));

  testPanel.classList.add("hidden");
  resultPanel.classList.remove("hidden");
  document.querySelector("#result-score").textContent = `${testTypeNames[activeTestType]}-score: ${score} / ${activeQuestions.length}`;
  document.querySelector("#result-message").textContent = timeExpired
    ? "De tijd is om! Je antwoorden zijn automatisch nagekeken."
    : score >= 6
      ? "Goed gedaan, je hebt een voldoende! Sterrenvanger is voor jou vrijgespeeld."
      : "Nog geen voldoende deze keer. Oefen nog even en probeer het opnieuw!";
  document.querySelector("#highscore").textContent = `Jouw hoogste ${testTypeNames[activeTestType]}-score: ${highscore} / ${activeQuestions.length}`;
  document.querySelector("#game-start-button").classList.toggle("hidden", score < 6);
  scoreSubmitForm.reset();
  scoreSubmitForm.classList.remove("hidden");
  document.querySelector("#score-nickname").disabled = false;
  scoreSubmitButton.disabled = !isScoreboardConfigured();
  scoreSubmitStatus.textContent = isScoreboardConfigured()
    ? `Vul een bijnaam in om je ${testTypeNames[activeTestType]}-score te delen.`
    : "Het gedeelde scorebord is nog niet gekoppeld.";
  document.querySelector("#retry-button").focus();
}

function drawStar(x, y, radius) {
  gameContext.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const pointRadius = point % 2 === 0 ? radius : radius * 0.45;
    const pointX = x + Math.cos(angle) * pointRadius;
    const pointY = y + Math.sin(angle) * pointRadius;
    if (point === 0) {
      gameContext.moveTo(pointX, pointY);
    } else {
      gameContext.lineTo(pointX, pointY);
    }
  }
  gameContext.closePath();
  gameContext.fill();
}

function drawGame() {
  const gradient = gameContext.createLinearGradient(0, 0, 0, gameCanvas.height);
  gradient.addColorStop(0, "#10264b");
  gradient.addColorStop(1, "#24557a");
  gameContext.fillStyle = gradient;
  gameContext.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  gameContext.fillStyle = "rgba(255, 255, 255, 0.75)";
  backgroundStars.forEach((star) => {
    gameContext.beginPath();
    gameContext.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    gameContext.fill();
  });

  gameObjects.forEach((object) => {
    if (object.type === "star") {
      gameContext.fillStyle = "#ffd34e";
      drawStar(object.x, object.y, object.radius);
      gameContext.fillStyle = "#fff3b0";
      gameContext.beginPath();
      gameContext.arc(object.x - 3, object.y - 3, 2, 0, Math.PI * 2);
      gameContext.fill();
    } else {
      gameContext.fillStyle = "#26333c";
      gameContext.beginPath();
      gameContext.arc(object.x, object.y, object.radius, 0, Math.PI * 2);
      gameContext.fill();
      gameContext.strokeStyle = "#ff806b";
      gameContext.lineWidth = 3;
      gameContext.beginPath();
      gameContext.moveTo(object.x + 5, object.y - 8);
      gameContext.lineTo(object.x + 10, object.y - 14);
      gameContext.stroke();
      gameContext.fillStyle = "#ff806b";
      gameContext.beginPath();
      gameContext.arc(object.x + 11, object.y - 15, 2, 0, Math.PI * 2);
      gameContext.fill();
    }
  });

  if (gameInvulnerability <= 0 || Math.floor(performance.now() / 100) % 2 === 0) {
    const left = gamePlayer.x - gamePlayer.width / 2;
    gameContext.fillStyle = "#a9f3dc";
    gameContext.beginPath();
    gameContext.moveTo(left, gamePlayer.y);
    gameContext.lineTo(left + 8, gamePlayer.y + gamePlayer.height);
    gameContext.lineTo(left + gamePlayer.width - 8, gamePlayer.y + gamePlayer.height);
    gameContext.lineTo(left + gamePlayer.width, gamePlayer.y);
    gameContext.closePath();
    gameContext.fill();
    gameContext.fillStyle = "#2eb69a";
    gameContext.fillRect(left - 4, gamePlayer.y - 4, gamePlayer.width + 8, 8);
  }

  gameContext.fillStyle = "rgba(0, 0, 0, 0.25)";
  gameContext.fillRect(0, gameCanvas.height - 6, gameCanvas.width, 6);
}

function finishGame(message) {
  if (!gameActive) {
    return;
  }

  gameActive = false;
  cancelAnimationFrame(gameFrameId);
  const previousHighscore = getHighscore(gameHighscoreKey);
  const highscore = Math.max(gameScore, previousHighscore);
  localStorage.setItem(gameHighscoreKey, String(highscore));
  document.querySelector("#game-highscore").textContent = String(highscore);
  document.querySelector("#game-again-button").classList.remove("hidden");
  gameFeedback.textContent = `${message} Je score: ${gameScore}.`;
  drawGame();
}

function updateGame(timestamp) {
  if (!gameActive) {
    return;
  }

  const elapsed = Math.min((timestamp - gameLastFrame) / 1000, 0.05);
  gameLastFrame = timestamp;
  gameSecondsRemaining = Math.max(0, gameSecondsRemaining - elapsed);
  document.querySelector("#game-timer").textContent = formatTime(Math.ceil(gameSecondsRemaining));

  if (gameSecondsRemaining <= 0) {
    finishGame("Tijd is om!");
    return;
  }

  if (gamePointerX !== null) {
    gamePlayer.x = gamePointerX;
  } else {
    if (gameKeys.has("arrowleft") || gameKeys.has("a")) {
      gamePlayer.x -= 390 * elapsed;
    }
    if (gameKeys.has("arrowright") || gameKeys.has("d")) {
      gamePlayer.x += 390 * elapsed;
    }
  }
  gamePlayer.x = Math.max(gamePlayer.width / 2, Math.min(gameCanvas.width - gamePlayer.width / 2, gamePlayer.x));
  gameInvulnerability = Math.max(0, gameInvulnerability - elapsed);

  gameSpawnClock += elapsed;
  if (gameSpawnClock >= 0.72) {
    gameSpawnClock = 0;
    gameObjects.push({
      type: Math.random() < 0.76 ? "star" : "bomb",
      x: Math.random() * (gameCanvas.width - 40) + 20,
      y: -20,
      radius: 13,
      speed: 115 + Math.random() * 100
    });
  }

  for (let index = gameObjects.length - 1; index >= 0; index -= 1) {
    const object = gameObjects[index];
    object.y += object.speed * elapsed;
    const caught = object.y + object.radius >= gamePlayer.y
      && object.y - object.radius <= gamePlayer.y + gamePlayer.height
      && Math.abs(object.x - gamePlayer.x) <= gamePlayer.width / 2 + object.radius;

    if (caught) {
      if (object.type === "star") {
        gameScore += 10;
        document.querySelector("#game-score").textContent = String(gameScore);
      } else if (gameInvulnerability <= 0) {
        gameLives -= 1;
        gameInvulnerability = 0.9;
        document.querySelector("#game-lives").textContent = "❤️".repeat(gameLives) + "🖤".repeat(3 - gameLives);
        if (gameLives <= 0) {
          gameObjects.splice(index, 1);
          finishGame("Geen levens meer!");
          return;
        }
      }
      gameObjects.splice(index, 1);
    } else if (object.y - object.radius > gameCanvas.height) {
      gameObjects.splice(index, 1);
    }
  }

  drawGame();
  gameFrameId = requestAnimationFrame(updateGame);
}

document.querySelectorAll("[data-test-type]").forEach((button) => {
  button.addEventListener("click", () => startTest(button.dataset.testType));
});
document.querySelector("#retry-button").addEventListener("click", () => startTest(activeTestType));
document.querySelector("#game-start-button").addEventListener("click", () => {
  resultPanel.classList.add("hidden");
  gamePanel.classList.remove("hidden");
  document.querySelector("#game-highscore").textContent = String(getHighscore(gameHighscoreKey));
  drawGame();
});

quizForm.addEventListener("change", updateAnsweredCount);
quizForm.addEventListener("submit", (event) => {
  event.preventDefault();
  finishTest(false);
});

scoreSubmitForm.addEventListener("submit", submitQuizScore);
document.querySelector("#refresh-scoreboard").addEventListener("click", loadScoreboard);

document.querySelector("#game-start-round-button").addEventListener("click", () => {
  cancelAnimationFrame(gameFrameId);
  gameScore = 0;
  gameSecondsRemaining = 300;
  gameLives = 3;
  gameSpawnClock = 0;
  gameInvulnerability = 0;
  gameObjects.length = 0;
  gameKeys.clear();
  gamePointerX = null;
  gamePlayer.x = gameCanvas.width / 2;
  document.querySelector("#game-score").textContent = "0";
  document.querySelector("#game-lives").textContent = "❤️❤️❤️";
  document.querySelector("#game-timer").textContent = "5:00";
  document.querySelector("#game-start-round-button").classList.add("hidden");
  document.querySelector("#game-again-button").classList.add("hidden");
  gameFeedback.textContent = "";
  gameActive = true;
  gameLastFrame = performance.now();
  gameCanvas.focus();
  gameFrameId = requestAnimationFrame(updateGame);
});

document.querySelector("#game-again-button").addEventListener("click", () => {
  document.querySelector("#game-again-button").classList.add("hidden");
  document.querySelector("#game-start-round-button").classList.remove("hidden");
  gameFeedback.textContent = "Vang de gouden sterren en ontwijk de bommen!";
  gameObjects.length = 0;
  drawGame();
});

gameCanvas.addEventListener("pointermove", (event) => {
  const bounds = gameCanvas.getBoundingClientRect();
  gamePointerX = (event.clientX - bounds.left) * gameCanvas.width / bounds.width;
});

gameCanvas.addEventListener("pointerleave", () => {
  gamePointerX = null;
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (gameActive && ["arrowleft", "arrowright", "a", "d"].includes(key)) {
    event.preventDefault();
    gamePointerX = null;
    gameKeys.add(key);
  }
});

document.addEventListener("keyup", (event) => {
  gameKeys.delete(event.key.toLowerCase());
});

drawGame();
loadScoreboard();
