const STORAGE_KEY = "flashcards-deck";
const CHOICE_COUNT = 4;

const tabs = document.querySelectorAll(".tab");
const studyView = document.getElementById("study-view");
const buildView = document.getElementById("build-view");

const studyModeBtns = document.querySelectorAll("[data-study-mode]");
const buildTypeBtns = document.querySelectorAll("[data-build-type]");

const emptyStudy = document.getElementById("empty-study");
const emptyQuiz = document.getElementById("empty-quiz");
const flashcardStudy = document.getElementById("flashcard-study");
const quizStudy = document.getElementById("quiz-study");

const flashcardProgress = document.getElementById("flashcard-progress");
const flashcardEl = document.getElementById("flashcard");
const cardText = document.getElementById("card-text");
const prevBtn = document.getElementById("prev-btn");
const flipBtn = document.getElementById("flip-btn");
const nextBtn = document.getElementById("next-btn");

const quizProgress = document.getElementById("quiz-progress");
const quizQuestion = document.getElementById("quiz-question");
const quizChoices = document.getElementById("quiz-choices");
const quizPrevBtn = document.getElementById("quiz-prev-btn");
const quizNextBtn = document.getElementById("quiz-next-btn");

const flashcardForm = document.getElementById("flashcard-form");
const frontInput = document.getElementById("front-input");
const backInput = document.getElementById("back-input");

const quizForm = document.getElementById("quiz-form");
const quizQuestionInput = document.getElementById("quiz-question-input");
const quizChoiceInputs = document.getElementById("quiz-choice-inputs");

const cardList = document.getElementById("card-list");

let cards = loadCards();
let studyMode = "flashcard";
let buildType = "flashcard";

let flashcardIndex = 0;
let showingBack = false;

let quizIndex = 0;
let quizAnswered = false;

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return parsed.map(normalizeCard);
  } catch {
    return [];
  }
}

function normalizeCard(card) {
  if (card.type === "quiz") {
    return {
      type: "quiz",
      question: card.question || "",
      choices: (card.choices || []).slice(0, CHOICE_COUNT).concat(
        Array(Math.max(0, CHOICE_COUNT - (card.choices || []).length)).fill("")
      ),
      correctIndex: Math.min(
        Math.max(0, card.correctIndex ?? 0),
        CHOICE_COUNT - 1
      ),
    };
  }
  return {
    type: "flashcard",
    front: card.front || "",
    back: card.back || "",
  };
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function flashcards() {
  return cards.filter((c) => c.type === "flashcard");
}

function quizCards() {
  return cards.filter((c) => c.type === "quiz");
}

function switchView(view) {
  const isStudy = view === "study";
  tabs.forEach((tab) => {
    const active = tab.dataset.view === view;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  studyView.classList.toggle("active", isStudy);
  studyView.hidden = !isStudy;
  buildView.classList.toggle("active", !isStudy);
  buildView.hidden = isStudy;
  if (isStudy) renderStudy();
  else renderBuild();
}

function setStudyMode(mode) {
  studyMode = mode;
  studyModeBtns.forEach((btn) => {
    const active = btn.dataset.studyMode === mode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  renderStudy();
}

function setBuildType(type) {
  buildType = type;
  buildTypeBtns.forEach((btn) => {
    const active = btn.dataset.buildType === type;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  flashcardForm.classList.toggle("hidden", type !== "flashcard");
  quizForm.classList.toggle("hidden", type !== "quiz");
}

function renderStudy() {
  if (studyMode === "flashcard") {
    renderFlashcardStudy();
  } else {
    renderQuizStudy();
  }
}

function renderFlashcardStudy() {
  const deck = flashcards();
  const hasCards = deck.length > 0;

  emptyStudy.classList.toggle("hidden", hasCards);
  flashcardStudy.classList.toggle("hidden", !hasCards);
  emptyQuiz.classList.add("hidden");
  quizStudy.classList.add("hidden");

  if (!hasCards) return;

  flashcardIndex = Math.min(flashcardIndex, deck.length - 1);
  showingBack = false;
  updateFlashcardDisplay();
}

function updateFlashcardDisplay() {
  const deck = flashcards();
  const card = deck[flashcardIndex];
  cardText.textContent = showingBack ? card.back : card.front;
  flashcardEl.classList.toggle("flipped", showingBack);
  flashcardProgress.textContent = `Card ${flashcardIndex + 1} of ${deck.length}`;
  prevBtn.disabled = flashcardIndex === 0;
  nextBtn.disabled = flashcardIndex === deck.length - 1;
}

function flipCard() {
  if (!flashcards().length) return;
  showingBack = !showingBack;
  updateFlashcardDisplay();
}

function renderQuizStudy() {
  const deck = quizCards();
  const hasCards = deck.length > 0;

  emptyQuiz.classList.toggle("hidden", hasCards);
  quizStudy.classList.toggle("hidden", !hasCards);
  emptyStudy.classList.add("hidden");
  flashcardStudy.classList.add("hidden");

  if (!hasCards) return;

  quizIndex = Math.min(quizIndex, deck.length - 1);
  quizAnswered = false;
  updateQuizDisplay();
}

function updateQuizDisplay() {
  const deck = quizCards();
  const card = deck[quizIndex];

  quizQuestion.textContent = card.question;
  quizProgress.textContent = `Question ${quizIndex + 1} of ${deck.length}`;
  quizPrevBtn.disabled = quizIndex === 0;
  quizNextBtn.disabled = !quizAnswered || quizIndex >= deck.length - 1;

  quizChoices.innerHTML = "";
  card.choices.forEach((choice, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-choice";
    btn.textContent = choice;
    btn.dataset.index = String(index);
    btn.disabled = quizAnswered;
    if (quizAnswered) {
      if (index === card.correctIndex) btn.classList.add("correct");
      else if (index === quizSelectedIndex) btn.classList.add("wrong");
    }
    btn.addEventListener("click", () => selectQuizAnswer(index));
    quizChoices.appendChild(btn);
  });
}

let quizSelectedIndex = null;

function selectQuizAnswer(index) {
  if (quizAnswered) return;
  const deck = quizCards();
  const card = deck[quizIndex];
  quizSelectedIndex = index;
  quizAnswered = true;
  updateQuizDisplay();
  quizNextBtn.disabled = false;
}

function renderBuild() {
  cardList.innerHTML = "";
  cards.forEach((card, index) => {
    const li = document.createElement("li");
    li.className = "card-item";

    if (card.type === "quiz") {
      const correct = card.choices[card.correctIndex];
      li.innerHTML = `
        <div class="card-item-content">
          <span class="card-item-badge">Quiz</span>
          <p class="card-item-front">${escapeHtml(card.question)}</p>
          <p class="card-item-back">Answer: ${escapeHtml(correct)}</p>
        </div>
        <button type="button" class="card-item-delete" data-index="${index}" aria-label="Delete question">Delete</button>
      `;
    } else {
      li.innerHTML = `
        <div class="card-item-content">
          <span class="card-item-badge">Flashcard</span>
          <p class="card-item-front">${escapeHtml(card.front)}</p>
          <p class="card-item-back">${escapeHtml(card.back)}</p>
        </div>
        <button type="button" class="card-item-delete" data-index="${index}" aria-label="Delete card">Delete</button>
      `;
    }
    cardList.appendChild(li);
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function buildQuizChoiceInputs() {
  quizChoiceInputs.innerHTML = "";
  for (let i = 0; i < CHOICE_COUNT; i++) {
    const row = document.createElement("label");
    row.className = "quiz-choice-input-row";
    row.innerHTML = `
      <input type="radio" name="correct-choice" value="${i}" ${i === 0 ? "checked" : ""} aria-label="Mark choice ${i + 1} as correct" />
      <input type="text" class="quiz-choice-input" placeholder="Choice ${i + 1}" required aria-label="Choice ${i + 1}" />
    `;
    quizChoiceInputs.appendChild(row);
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view));
});

studyModeBtns.forEach((btn) => {
  btn.addEventListener("click", () => setStudyMode(btn.dataset.studyMode));
});

buildTypeBtns.forEach((btn) => {
  btn.addEventListener("click", () => setBuildType(btn.dataset.buildType));
});

flashcardEl.addEventListener("click", flipCard);
flipBtn.addEventListener("click", flipCard);

prevBtn.addEventListener("click", () => {
  if (flashcardIndex > 0) {
    flashcardIndex -= 1;
    showingBack = false;
    updateFlashcardDisplay();
  }
});

nextBtn.addEventListener("click", () => {
  const deck = flashcards();
  if (flashcardIndex < deck.length - 1) {
    flashcardIndex += 1;
    showingBack = false;
    updateFlashcardDisplay();
  }
});

quizPrevBtn.addEventListener("click", () => {
  if (quizIndex > 0) {
    quizIndex -= 1;
    quizSelectedIndex = null;
    quizAnswered = false;
    updateQuizDisplay();
  }
});

quizNextBtn.addEventListener("click", () => {
  const deck = quizCards();
  if (!quizAnswered || quizIndex >= deck.length - 1) return;
  quizIndex += 1;
  quizSelectedIndex = null;
  quizAnswered = false;
  updateQuizDisplay();
});

flashcardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const front = frontInput.value.trim();
  const back = backInput.value.trim();
  if (!front || !back) return;

  cards.push({ type: "flashcard", front, back });
  saveCards();
  frontInput.value = "";
  backInput.value = "";
  frontInput.focus();
  renderBuild();
});

quizForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const question = quizQuestionInput.value.trim();
  const rows = quizChoiceInputs.querySelectorAll(".quiz-choice-input-row");
  const choices = [];
  let correctIndex = 0;

  rows.forEach((row, i) => {
    const text = row.querySelector(".quiz-choice-input").value.trim();
    choices.push(text);
    if (row.querySelector('input[type="radio"]').checked) {
      correctIndex = i;
    }
  });

  if (!question || choices.some((c) => !c)) return;

  cards.push({ type: "quiz", question, choices, correctIndex });
  saveCards();
  quizQuestionInput.value = "";
  rows.forEach((row) => {
    row.querySelector(".quiz-choice-input").value = "";
    row.querySelector('input[type="radio"]').checked = row === rows[0];
  });
  quizQuestionInput.focus();
  renderBuild();
});

cardList.addEventListener("click", (e) => {
  const btn = e.target.closest(".card-item-delete");
  if (!btn) return;
  const index = Number(btn.dataset.index);
  cards.splice(index, 1);
  saveCards();
  if (flashcardIndex >= flashcards().length) {
    flashcardIndex = Math.max(0, flashcards().length - 1);
  }
  if (quizIndex >= quizCards().length) {
    quizIndex = Math.max(0, quizCards().length - 1);
  }
  renderBuild();
});

buildQuizChoiceInputs();
setBuildType("flashcard");
switchView("study");
