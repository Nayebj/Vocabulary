let data = JSON.parse(localStorage.getItem("vocabularyData")) || {
    languages: [],
    selectedLanguage: null,
    weeklyGoal: 0
};

let meanings = [];
let flashcardIndex = 0;
let editingWordId = null;

const languageList = document.getElementById("languageList");

const addLanguageBtn = document.getElementById("addLanguageBtn");
const languageModal = document.getElementById("languageModal");
const newLanguageInput = document.getElementById("newLanguageInput");
const saveLanguageBtn = document.getElementById("saveLanguageBtn");
const closeLanguageModal = document.getElementById("closeLanguageModal");

const wordForm = document.getElementById("wordForm");
const wordInput = document.getElementById("wordInput");
const categoryInput = document.getElementById("categoryInput");
const levelInput = document.getElementById("levelInput");
const topicInput = document.getElementById("topicInput");
const meaningInput = document.getElementById("meaningInput");
const meaningsContainer = document.getElementById("meaningsContainer");
const exampleInput = document.getElementById("exampleInput");
const wordList = document.getElementById("wordList");

const categoryFilter = document.getElementById("categoryFilter");
const levelFilter = document.getElementById("levelFilter");

const totalWords = document.getElementById("totalWords");
const masteredWords = document.getElementById("masteredWords");
const reviewWords = document.getElementById("reviewWords");
const goalProgress = document.getElementById("goalProgress");
const goalBar = document.getElementById("goalBar");

const weeklyGoalCard = document.getElementById("weeklyGoalCard");
const goalModal = document.getElementById("goalModal");
const goalInput = document.getElementById("goalInput");
const saveGoalBtn = document.getElementById("saveGoalBtn");
const closeGoalModal = document.getElementById("closeGoalModal");

const editModal = document.getElementById("editModal");
const editWordInput = document.getElementById("editWordInput");
const editCategoryInput = document.getElementById("editCategoryInput");
const editLevelInput = document.getElementById("editLevelInput");
const editTopicInput = document.getElementById("editTopicInput");
const editMeaningsInput = document.getElementById("editMeaningsInput");
const editExamplesInput = document.getElementById("editExamplesInput");
const saveEditBtn = document.getElementById("saveEditBtn");
const closeEditModal = document.getElementById("closeEditModal");

const openFlashcardsBtn = document.getElementById("openFlashcardsBtn");
const flashcardModal = document.getElementById("flashcardModal");
const closeFlashcards = document.getElementById("closeFlashcards");
const flashcard = document.getElementById("flashcard");
const flashcardWord = document.getElementById("flashcardWord");
const flashcardMeaning = document.getElementById("flashcardMeaning");
const cardCounter = document.getElementById("cardCounter");

const masteredBtn = document.getElementById("masteredBtn");
const reviewBtn = document.getElementById("reviewBtn");
const prevCard = document.getElementById("prevCard");
const nextCard = document.getElementById("nextCard");

function saveData() {
    localStorage.setItem("vocabularyData", JSON.stringify(data));
}

function getCurrentLanguage() {
    return data.languages.find(language => language.id === data.selectedLanguage);
}

function textToList(text) {
    return text
        .split("\n")
        .map(item => item.trim())
        .filter(item => item !== "");
}

/* IDIOMAS */

addLanguageBtn.addEventListener("click", () => {
    languageModal.style.display = "flex";
    newLanguageInput.focus();
});

closeLanguageModal.addEventListener("click", () => {
    languageModal.style.display = "none";
});

saveLanguageBtn.addEventListener("click", () => {
    const name = newLanguageInput.value.trim();

    if (!name) {
        alert("Escribe el nombre del idioma.");
        return;
    }

    const newLanguage = {
        id: Date.now(),
        name: name,
        words: []
    };

    data.languages.push(newLanguage);
    data.selectedLanguage = newLanguage.id;

    saveData();
    renderLanguages();
    renderWords();
    updateStats();

    newLanguageInput.value = "";
    languageModal.style.display = "none";
});

function renderLanguages() {
    languageList.innerHTML = "";

    data.languages.forEach(language => {
        const li = document.createElement("li");

        li.className = "language-item";

        if (language.id === data.selectedLanguage) {
            li.classList.add("active");
        }

        li.innerHTML = `
            <span>🌐 ${language.name}</span>
            <button class="delete-language" data-id="${language.id}">×</button>
        `;

        li.addEventListener("click", () => {
            data.selectedLanguage = language.id;

            saveData();
            renderLanguages();
            renderWords();
            updateStats();
        });

        languageList.appendChild(li);
    });
}

document.addEventListener("click", event => {
    if (event.target.classList.contains("delete-language")) {
        event.stopPropagation();

        const id = Number(event.target.dataset.id);

        if (!confirm("¿Eliminar este idioma?")) {
            return;
        }

        data.languages = data.languages.filter(language => language.id !== id);

        if (data.selectedLanguage === id) {
            data.selectedLanguage = data.languages[0]?.id || null;
        }

        saveData();
        renderLanguages();
        renderWords();
        updateStats();
    }
});

/* META SEMANAL */

weeklyGoalCard.addEventListener("click", () => {
    goalInput.value = data.weeklyGoal || "";
    goalModal.style.display = "flex";
    goalInput.focus();
});

closeGoalModal.addEventListener("click", () => {
    goalModal.style.display = "none";
});

saveGoalBtn.addEventListener("click", () => {
    const goal = Number(goalInput.value);

    if (goal <= 0) {
        alert("Ingresa una meta válida.");
        return;
    }

    data.weeklyGoal = goal;

    saveData();
    updateStats();

    goalModal.style.display = "none";
});

/* SIGNIFICADOS */

meaningInput.addEventListener("keydown", event => {
    if (event.key !== "Enter") {
        return;
    }

    event.preventDefault();

    const value = meaningInput.value.trim();

    if (!value) {
        return;
    }

    meanings.push(value);
    meaningInput.value = "";

    renderMeanings();
});

function renderMeanings() {
    meaningsContainer.innerHTML = "";

    meanings.forEach((meaning, index) => {
        const tag = document.createElement("div");

        tag.className = "meaning-tag";

        tag.innerHTML = `
            <span>${meaning}</span>
            <button class="remove-meaning" data-index="${index}">×</button>
        `;

        meaningsContainer.appendChild(tag);
    });
}

document.addEventListener("click", event => {
    if (event.target.classList.contains("remove-meaning")) {
        const index = Number(event.target.dataset.index);

        meanings.splice(index, 1);

        renderMeanings();
    }
});

/* GUARDAR PALABRA */

wordForm.addEventListener("submit", event => {
    event.preventDefault();

    const currentLanguage = getCurrentLanguage();

    if (!currentLanguage) {
        alert("Primero crea un idioma.");
        return;
    }

    if (meanings.length === 0) {
        alert("Agrega al menos un significado.");
        return;
    }

    const newWord = {
        id: Date.now(),
        word: wordInput.value.trim(),
        category: categoryInput.value,
        level: levelInput.value,
        topic: topicInput.value.trim(),
        meanings: [...meanings],
        examples: textToList(exampleInput.value),
        status: "review"
    };

    currentLanguage.words.push(newWord);

    saveData();
    renderWords();
    updateStats();

    wordForm.reset();
    meanings = [];
    renderMeanings();
});

/* FILTROS */

categoryFilter.addEventListener("change", renderWords);
levelFilter.addEventListener("change", renderWords);

function getFilteredWords(words) {
    const selectedCategory = categoryFilter.value;
    const selectedLevel = levelFilter.value;

    return words.filter(word => {
        const categoryMatch =
            selectedCategory === "all" || word.category === selectedCategory;

        const levelMatch =
            selectedLevel === "all" || word.level === selectedLevel;

        return categoryMatch && levelMatch;
    });
}

/* MOSTRAR PALABRAS */

function renderWords() {
    const currentLanguage = getCurrentLanguage();

    wordList.innerHTML = "";

    if (!currentLanguage) {
        wordList.innerHTML = `
            <div class="empty-state">
                Crea un idioma para comenzar.
            </div>
        `;
        return;
    }

    const filteredWords = getFilteredWords(currentLanguage.words);

    if (filteredWords.length === 0) {
        wordList.innerHTML = `
            <div class="empty-state">
                No hay palabras para mostrar con estos filtros.
            </div>
        `;
        return;
    }

    filteredWords.forEach(word => {
        const card = document.createElement("div");

        card.className = `word-card ${word.status}`;

        const examples = word.examples || [];

        card.innerHTML = `
            <div class="word-header">
                <h3>${word.word}</h3>
                <span class="level-badge">${word.level}</span>
            </div>

            ${
                word.topic
                ? `<span class="topic-badge">${word.topic}</span>`
                : ""
            }

            <p>
                <strong>Categoría:</strong> ${word.category}
            </p>

            <p>
                <strong>Significados:</strong>
            </p>

            <ul>
                ${word.meanings.map(meaning => `<li>${meaning}</li>`).join("")}
            </ul>

            <p>
                <strong>Ejemplos:</strong>
            </p>

            <ul>
                ${
                    examples.length > 0
                    ? examples.map(example => `<li>${example}</li>`).join("")
                    : "<li>Sin ejemplo</li>"
                }
            </ul>

            <div class="status ${word.status}">
                ${word.status === "mastered" ? "DOMINADA" : "POR REPASAR"}
            </div>

            <div class="word-actions">
                <button class="edit-word" data-id="${word.id}" title="Editar">✏️</button>
                <button class="delete-word" data-id="${word.id}" title="Eliminar">🗑️</button>
            </div>
        `;

        wordList.appendChild(card);
    });
}

/* EDITAR Y ELIMINAR */

document.addEventListener("click", event => {
    if (event.target.classList.contains("delete-word")) {
        const currentLanguage = getCurrentLanguage();

        const id = Number(event.target.dataset.id);

        if (!confirm("¿Eliminar esta palabra?")) {
            return;
        }

        currentLanguage.words = currentLanguage.words.filter(word => word.id !== id);

        if (flashcardIndex >= currentLanguage.words.length) {
            flashcardIndex = 0;
        }

        saveData();
        renderWords();
        updateStats();
    }

    if (event.target.classList.contains("edit-word")) {
        const currentLanguage = getCurrentLanguage();

        const id = Number(event.target.dataset.id);

        const word = currentLanguage.words.find(item => item.id === id);

        if (!word) {
            return;
        }

        editingWordId = id;

        editWordInput.value = word.word;
        editCategoryInput.value = word.category;
        editLevelInput.value = word.level;
        editTopicInput.value = word.topic || "";
        editMeaningsInput.value = word.meanings.join("\n");
        editExamplesInput.value = (word.examples || []).join("\n");

        editModal.style.display = "flex";
        editWordInput.focus();
    }
});

closeEditModal.addEventListener("click", () => {
    editModal.style.display = "none";
    editingWordId = null;
});

saveEditBtn.addEventListener("click", () => {
    const currentLanguage = getCurrentLanguage();

    if (!currentLanguage || editingWordId === null) {
        return;
    }

    const word = currentLanguage.words.find(item => item.id === editingWordId);

    if (!word) {
        return;
    }

    const newWord = editWordInput.value.trim();
    const newCategory = editCategoryInput.value;
    const newMeanings = textToList(editMeaningsInput.value);
    const newExamples = textToList(editExamplesInput.value);

    if (!newWord) {
        alert("La palabra no puede estar vacía.");
        return;
    }

    if (newMeanings.length === 0) {
        alert("Debe existir al menos un significado.");
        return;
    }

    word.word = newWord;
    word.category = newCategory;
    word.level = editLevelInput.value;
    word.topic = editTopicInput.value.trim();
    word.meanings = newMeanings;
    word.examples = newExamples;

    saveData();
    renderWords();
    updateStats();

    if (flashcardModal.style.display === "flex") {
        loadFlashcard();
    }

    editModal.style.display = "none";
    editingWordId = null;
});

/* ESTADÍSTICAS */

function updateStats() {
    const currentLanguage = getCurrentLanguage();

    if (!currentLanguage) {
        totalWords.textContent = 0;
        masteredWords.textContent = 0;
        reviewWords.textContent = 0;
        goalProgress.textContent = `0 / ${data.weeklyGoal}`;
        goalBar.style.width = "0%";
        return;
    }

    const total = currentLanguage.words.length;

    const mastered = currentLanguage.words.filter(word => word.status === "mastered").length;

    const review = currentLanguage.words.filter(word => word.status !== "mastered").length;

    totalWords.textContent = total;
    masteredWords.textContent = mastered;
    reviewWords.textContent = review;

    goalProgress.textContent = `${total} / ${data.weeklyGoal}`;

    let progress = 0;

    if (data.weeklyGoal > 0) {
        progress = Math.min((total / data.weeklyGoal) * 100, 100);
    }

    goalBar.style.width = `${progress}%`;
}

/* FLASHCARDS */

openFlashcardsBtn.addEventListener("click", () => {
    const currentLanguage = getCurrentLanguage();

    if (!currentLanguage || currentLanguage.words.length === 0) {
        alert("No hay palabras registradas.");
        return;
    }

    flashcardIndex = 0;

    loadFlashcard();

    flashcardModal.style.display = "flex";
});

closeFlashcards.addEventListener("click", () => {
    flashcardModal.style.display = "none";
    flashcard.classList.remove("flipped");
});

function loadFlashcard() {
    const currentLanguage = getCurrentLanguage();

    if (!currentLanguage || currentLanguage.words.length === 0) {
        return;
    }

    const word = currentLanguage.words[flashcardIndex];

    flashcardWord.textContent = word.word.toUpperCase();

    flashcardMeaning.innerHTML = word.meanings.join("<br>");

    cardCounter.textContent = `${flashcardIndex + 1} / ${currentLanguage.words.length}`;

    flashcard.classList.remove("flipped");
}

flashcard.addEventListener("click", () => {
    flashcard.classList.toggle("flipped");
});

nextCard.addEventListener("click", () => {
    const currentLanguage = getCurrentLanguage();

    flashcardIndex++;

    if (flashcardIndex >= currentLanguage.words.length) {
        flashcardIndex = 0;
    }

    loadFlashcard();
});

prevCard.addEventListener("click", () => {
    const currentLanguage = getCurrentLanguage();

    flashcardIndex--;

    if (flashcardIndex < 0) {
        flashcardIndex = currentLanguage.words.length - 1;
    }

    loadFlashcard();
});

masteredBtn.addEventListener("click", event => {
    event.stopPropagation();

    const currentLanguage = getCurrentLanguage();

    currentLanguage.words[flashcardIndex].status = "mastered";

    saveData();
    renderWords();
    updateStats();
    loadFlashcard();
});

reviewBtn.addEventListener("click", event => {
    event.stopPropagation();

    const currentLanguage = getCurrentLanguage();

    currentLanguage.words[flashcardIndex].status = "review";

    saveData();
    renderWords();
    updateStats();
    loadFlashcard();
});

/* CERRAR MODALES */

window.addEventListener("click", event => {
    if (event.target === languageModal) {
        languageModal.style.display = "none";
    }

    if (event.target === goalModal) {
        goalModal.style.display = "none";
    }

    if (event.target === editModal) {
        editModal.style.display = "none";
        editingWordId = null;
    }

    if (event.target === flashcardModal) {
        flashcardModal.style.display = "none";
        flashcard.classList.remove("flipped");
    }
});

/* INICIO */

renderLanguages();
renderWords();
updateStats();