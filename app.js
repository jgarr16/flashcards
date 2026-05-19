const STORAGE_KEY = "flashcards-deck";

const tabs = document.querySelectorAll(".tab");
const studyView = document.getElementById("study-view");
const buildView = document.getElementById("build-view");
const emptyStudy = document.getElementById("empty-study");
const studyArea = document.getElementById("study-area");
const progress = document.getElementById("progress");
const flashcard = document.getElementById("flashcard");
const cardText = document.getElementById("card-text");
const cardLabel = flashcard.querySelector(".card-label");
const prevBtn = document.getElementById("prev-btn");
const flipBtn = document.getElementById("flip-btn");
const nextBtn = document.getElementById("next-btn");
const cardForm = document.getElementById("card-form");
const frontInput = document.getElementById("front-input");
const backInput = document.getElementById("back-input");
const cardList = document.getElementById("card-list");

let cards = loadCards();
let currentIndex = 0;
let showingBack = false;

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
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

function renderStudy() {
  const hasCards = cards.length > 0;
  emptyStudy.classList.toggle("hidden", hasCards);
  studyArea.classList.toggle("hidden", !hasCards);
  if (!hasCards) return;

  currentIndex = Math.min(currentIndex, cards.length - 1);
  showingBack = false;
  updateCardDisplay();
}

function updateCardDisplay() {
  const card = cards[currentIndex];
  cardText.textContent = showingBack ? card.back : card.front;
  cardLabel.textContent = showingBack ? "Back" : "Front";
  flashcard.classList.toggle("flipped", showingBack);
  progress.textContent = `Card ${currentIndex + 1} of ${cards.length}`;
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === cards.length - 1;
}

function flipCard() {
  if (!cards.length) return;
  showingBack = !showingBack;
  updateCardDisplay();
}

function renderBuild() {
  cardList.innerHTML = "";
  cards.forEach((card, index) => {
    const li = document.createElement("li");
    li.className = "card-item";
    li.innerHTML = `
      <div class="card-item-content">
        <p class="card-item-front">${escapeHtml(card.front)}</p>
        <p class="card-item-back">${escapeHtml(card.back)}</p>
      </div>
      <button type="button" class="card-item-delete" data-index="${index}" aria-label="Delete card">Delete</button>
    `;
    cardList.appendChild(li);
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view));
});

flashcard.addEventListener("click", flipCard);
flipBtn.addEventListener("click", flipCard);

prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex -= 1;
    showingBack = false;
    updateCardDisplay();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentIndex < cards.length - 1) {
    currentIndex += 1;
    showingBack = false;
    updateCardDisplay();
  }
});

cardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const front = frontInput.value.trim();
  const back = backInput.value.trim();
  if (!front || !back) return;

  cards.push({ front, back });
  saveCards();
  frontInput.value = "";
  backInput.value = "";
  frontInput.focus();
  renderBuild();
});

cardList.addEventListener("click", (e) => {
  const btn = e.target.closest(".card-item-delete");
  if (!btn) return;
  const index = Number(btn.dataset.index);
  cards.splice(index, 1);
  saveCards();
  if (currentIndex >= cards.length) {
    currentIndex = Math.max(0, cards.length - 1);
  }
  renderBuild();
});

switchView("study");
