const textDisplay = document.getElementById("text-display");
const textInput = document.getElementById("text-input");
const timerElement = document.getElementById("timer");
const speedElement = document.getElementById("speed");
const accuracyElement = document.getElementById("accuracy");
const restartBtn = document.getElementById("restart-btn");
const leaderboardBody = document.getElementById("leaderboard-body");
const usernameInput = document.getElementById("username");
const clearBtn = document.getElementById("clear-btn");

let timer = 0;
let interval = null;
let started = false;

const sampleText = [
  "Typing is a skill that improves with practice.",
  "The quick brown fox jumps over the lazy dog.",
  "Programming makes life easier if you practice daily.",
  "Consistent typing practice increases speed and accuracy."
];

function loadNewText() {
  const randomText = sampleText[Math.floor(Math.random() * sampleText.length)];
  textDisplay.innerHTML = "";
  randomText.split("").forEach(char => {
    const span = document.createElement("span");
    span.innerText = char;
    textDisplay.appendChild(span);
  });
}

function startTimer() {
  interval = setInterval(() => {
    timer++;
    timerElement.textContent = timer;
    calculateStats();
  }, 1000);
}

function calculateStats() {
  const typedText = textInput.value;
  const spans = textDisplay.querySelectorAll("span");

  let correctChars = 0;
  let totalTyped = typedText.length;

  spans.forEach((span, index) => {
    const typedChar = typedText[index];
    if (typedChar == null) {
      span.classList.remove("correct", "incorrect");
    } else if (typedChar === span.innerText) {
      span.classList.add("correct");
      span.classList.remove("incorrect");
      correctChars++;
    } else {
      span.classList.add("incorrect");
      span.classList.remove("correct");
    }
  });

  const wordsTyped = typedText.trim().split(/\s+/).filter(word => word.length > 0).length;
  const minutes = timer / 60;
  const wpm = minutes > 0 ? Math.round(wordsTyped / minutes) : 0;
  speedElement.textContent = wpm;

  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 0;
  accuracyElement.textContent = accuracy;
}

function saveScore(username, wpm, accuracy, time) {
  if (!username) username = "Guest";

  let scores = JSON.parse(localStorage.getItem("typingScores")) || [];
  scores.push({ username, wpm, accuracy, time });
  scores.sort((a, b) => b.wpm - a.wpm);
  scores = scores.slice(0, 10);
  localStorage.setItem("typingScores", JSON.stringify(scores));
  displayLeaderboard();
}

function displayLeaderboard() {
  let scores = JSON.parse(localStorage.getItem("typingScores")) || [];
  leaderboardBody.innerHTML = "";
  scores.forEach((score, index) => {
    const row = `<tr>
      <td>${index + 1}</td>
      <td>${score.username}</td>
      <td>${score.wpm}</td>
      <td>${score.accuracy}%</td>
      <td>${score.time}</td>
    </tr>`;
    leaderboardBody.innerHTML += row;
  });
}

textInput.addEventListener("input", () => {
  if (!started) {
    started = true;
    startTimer();
  }
  calculateStats();

  const spans = textDisplay.querySelectorAll("span");
  const typedText = textInput.value;
  if (typedText.length === spans.length) {
    clearInterval(interval);
    const wpm = parseInt(speedElement.textContent);
    const accuracy = parseInt(accuracyElement.textContent);
    const username = usernameInput.value.trim();
    saveScore(username, wpm, accuracy, timer);
  }
});

restartBtn.addEventListener("click", () => {
  clearInterval(interval);
  timer = 0;
  started = false;
  textInput.value = "";
  timerElement.textContent = "0";
  speedElement.textContent = "0";
  accuracyElement.textContent = "0";
  loadNewText();
});

clearBtn.addEventListener("click", () => {
  localStorage.removeItem("typingScores");
  displayLeaderboard();
});

loadNewText();
displayLeaderboard();