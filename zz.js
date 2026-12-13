// ==========================================
// 1. INITIAL DATA & GLOBALS
// ==========================================

let sets = JSON.parse(localStorage.getItem('flashflow_sets_v4')) || ((window.isGuestMode && window.isGuestMode()) ? [] : [
    {
        id: 1,
        title: "my own notes",
        description: "English vocabulary and notes",
        cards: [
            { front: "Ephemeral", back: "Lasting for a very short time", memorized: false, favorite: false },
            { front: "Pragmatic", back: "Dealing with things sensibly and realistically", memorized: false, favorite: false },
            { front: "Meticulous", back: "Showing great attention to detail", memorized: false, favorite: false }
        ]
    },
    {
        id: 2,
        title: "kanji",
        description: "N5 Beginner Kanji characters",
        cards: [
            { front: "日", back: "Sun / Day", memorized: false, favorite: false },
            { front: "月", back: "Moon / Month", memorized: false, favorite: false },
            { front: "火", back: "Fire", memorized: false, favorite: false },
            { front: "水", back: "Water", memorized: false, favorite: false }
        ]
    }
]);

function normalizeSets() {
    if (!Array.isArray(sets)) sets = [];
    sets.forEach(set => {
        if (!Array.isArray(set.cards)) set.cards = [];
        set.cards.forEach(card => {
            card.memorized = Boolean(card.memorized);
            card.favorite = Boolean(card.favorite);
        });
    });
}
normalizeSets();

let currentSetId = null;
let quizIndex = 0;
let quizMode = null;
let sessionCards = [];
let correctCount = 0;
let incorrectCount = 0;
let incorrectCardsList = [];
let activeFilter = 'all';
let searchQuery = '';
let activeTermElem = null;
let activeTermVal = null;

// Selection state inside a set
let isSelectMode = false;
let selectedCardIndices = new Set();

// Study pool state ('all' | 'not-memorized' | 'memorized' | 'favorites')
let studySourceType = 'pool';
let selectedStudyPool = 'all';

function saveDB() {
    localStorage.setItem('flashflow_sets_v4', JSON.stringify(sets));
}

function isMyanmar() {
    return window.Prefs && window.Prefs.lang === 'my';
}

function refreshLang() {
    if (isMyanmar() && typeof window.Prefs.translate === 'function') {
        window.Prefs.translate();
    }
}

window.addEventListener('prefschange', (e) => {
    if (e.detail && e.detail.key === 'lang') {
        syncSelectionUI();
        renderCardsList();
    }
});

// ==========================================
// 2. NAVIGATION & DASHBOARD
// ==========================================

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    if (viewId !== 'detail-view') {
        hideBottomSelectionBar();
    }
    if (viewId === 'dashboard-view') renderDashboard();
    refreshLang();
}

function exitSetDetail() {
    resetSelectionState();
    resetSearchState();
    showView('dashboard-view');
}

function renderDashboard() {
    const grid = document.getElementById('sets-grid');
    if (!sets.length) {
        grid.innerHTML = '<p style="grid-column:1/-1;color:var(--text-muted)">No sets yet. Tap the Create Set button to make one.</p>';
        refreshLang();
        return;
    }
    grid.innerHTML = sets.map(set => `
        <div class="set-card" onclick="openSetDetail(${set.id})">
            <button class="delete-set-btn" title="Delete set" aria-label="Delete set" onclick="event.stopPropagation(); deleteSet(${set.id})">✕</button>
            <div>
                <h3>${escapeHtml(set.title)}</h3>
                <p>${escapeHtml(set.description || 'No description')}</p>
            </div>
            <div class="set-stats">
                <span>${isMyanmar() ? set.cards.length + ' ကတ် စုစုပေါင်း' : set.cards.length + ' cards total'}</span>
            </div>
        </div>
    `).join('');
    refreshLang();
}

function openSetDetail(setId) {
    const switchingSet = currentSetId !== setId;
    currentSetId = setId;
    if (switchingSet) {
        resetSelectionState();
        resetSearchState();
    }

    const set = sets.find(s => s.id === setId);
    if (!set) return;

    document.getElementById('detail-title').innerText = set.title;
    document.getElementById('detail-desc').innerText = set.description || 'No description';

    renderCardsList();
    syncSelectionUI();
    showView('detail-view');
}

function setCardFilter(filter, btn) {
    activeFilter = filter;
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderCardsList();
    syncSelectionUI();
}

function handleSearchInput(val) {
    searchQuery = val.trim().toLowerCase();
    const clearBtn = document.getElementById('searchClearBtn');
    if (clearBtn) {
        clearBtn.classList.toggle('visible', val.length > 0);
    }
    renderCardsList();
    syncSelectionUI();
}

function clearSetSearch() {
    const input = document.getElementById('setSearchInput');
    if (input) input.value = '';
    handleSearchInput('');
}

function resetSearchState() {
    searchQuery = '';
    const input = document.getElementById('setSearchInput');
    const clearBtn = document.getElementById('searchClearBtn');
    if (input) input.value = '';
    if (clearBtn) clearBtn.classList.remove('visible');
}

function getFilteredCardItems() {
    const set = sets.find(s => s.id === currentSetId);
    if (!set) return [];

    return set.cards
        .map((card, originalIndex) => ({ card, originalIndex }))
        .filter(({ card }) => {
            if (activeFilter === 'memorized' && !card.memorized) return false;
            if (activeFilter === 'not-memorized' && card.memorized) return false;
            if (searchQuery) {
                const frontMatch = (card.front || '').toLowerCase().includes(searchQuery);
                const backMatch = (card.back || '').toLowerCase().includes(searchQuery);
                if (!frontMatch && !backMatch) return false;
            }
            return true;
        });
}

function renderCardsList() {
    const set = sets.find(s => s.id === currentSetId);
    if (!set) return;

    const memorizedCount = set.cards.filter(c => c.memorized).length;
    const notMemorizedCount = set.cards.length - memorizedCount;

    document.getElementById('count-all').innerText = set.cards.length;
    document.getElementById('count-memorized').innerText = memorizedCount;
    document.getElementById('count-not-memorized').innerText = notMemorizedCount;

    const visibleItems = getFilteredCardItems();
    const previewList = document.getElementById('cards-preview-list');

    if (visibleItems.length === 0) {
        const emptyMessage = searchQuery
            ? (isMyanmar()
                ? `ဤအပိုင်းတွင် "${escapeHtml(searchQuery)}" နှင့် ကိုက်ညီသော ကတ်မရှိပါ။`
                : `No cards match "${escapeHtml(searchQuery)}" in this tab.`)
            : 'No cards found in this section.';
        previewList.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 2rem;">${emptyMessage}</p>`;
        refreshLang();
        return;
    }

    previewList.innerHTML = visibleItems.map(({ card: c, originalIndex }) => {
        const isChecked = selectedCardIndices.has(originalIndex);
        return `
            <div class="card-preview-item ${isSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}"
                 ${isSelectMode ? `onclick="handleCardRowClick(event, ${originalIndex})"` : ''}>
                <div class="card-item-left">
                    ${isSelectMode ? `
                        <input type="checkbox"
                               class="card-select-checkbox"
                               ${isChecked ? 'checked' : ''}
                               onclick="event.stopPropagation(); toggleCardSelection(${originalIndex})"
                               aria-label="Select card ${escapeHtml(c.front)}">
                    ` : ''}
                    <div>
                        <strong style="color: var(--text-main, #FFFFFF); font-weight: 600;">${originalIndex + 1}. ${escapeHtml(c.front)}</strong>
                        <span style="color: var(--text-muted, #CBD5E1); margin-left: 1rem;">${escapeHtml(c.back)}</span>
                    </div>
                </div>
                <div class="card-item-right">
                    <button type="button"
                            class="fav-btn ${c.favorite ? 'is-fav' : ''}"
                            title="${c.favorite ? 'Remove from favorites' : 'Add to favorites'}"
                            aria-label="${c.favorite ? 'Remove from favorites' : 'Add to favorites'}"
                            onclick="event.stopPropagation(); toggleSingleFavorite(${originalIndex})">
                        ${c.favorite ? '♥' : '♡'}
                    </button>
                    <span style="font-size: 0.8rem; padding: 0.25rem 0.6rem; border-radius: 4px; background: ${c.memorized ? '#dcfce7' : '#fee2e2'}; color: ${c.memorized ? '#166534' : '#991b1b'}; font-weight: 500;">
                        ${c.memorized ? 'Memorized' : 'Not Memorized'}
                    </span>
                </div>
            </div>
        `;
    }).join('');
    refreshLang();
}

// ==========================================
// 2B. FAVORITE & SELECTION MODE
// ==========================================

function toggleSingleFavorite(cardIndex) {
    const set = sets.find(s => s.id === currentSetId);
    if (!set || !set.cards[cardIndex]) return;

    set.cards[cardIndex].favorite = !set.cards[cardIndex].favorite;
    saveDB();
    renderCardsList();
    syncSelectionUI();
}

function hideBottomSelectionBar() {
    const bar = document.getElementById('bottomSelectionBar');
    if (bar) bar.classList.remove('active');
}

function resetSelectionState() {
    isSelectMode = false;
    selectedCardIndices.clear();
    syncSelectionUI();
}

function toggleSelectMode() {
    if (isSelectMode) {
        exitSelectMode();
    } else {
        isSelectMode = true;
        selectedCardIndices.clear();
        renderCardsList();
        syncSelectionUI();
    }
}

function exitSelectMode() {
    isSelectMode = false;
    selectedCardIndices.clear();
    renderCardsList();
    syncSelectionUI();
}

function handleCardRowClick(event, index) {
    if (!isSelectMode) return;
    if (event.target.closest('.fav-btn') || event.target.classList.contains('card-select-checkbox')) {
        return;
    }
    toggleCardSelection(index);
}

function toggleCardSelection(index) {
    if (selectedCardIndices.has(index)) {
        selectedCardIndices.delete(index);
    } else {
        selectedCardIndices.add(index);
    }
    renderCardsList();
    syncSelectionUI();
}

function toggleSelectAllVisible() {
    const visibleIndices = getFilteredCardItems().map(item => item.originalIndex);
    const allVisibleSelected = visibleIndices.length > 0 && visibleIndices.every(idx => selectedCardIndices.has(idx));

    if (allVisibleSelected) {
        visibleIndices.forEach(idx => selectedCardIndices.delete(idx));
    } else {
        visibleIndices.forEach(idx => selectedCardIndices.add(idx));
    }
    renderCardsList();
    syncSelectionUI();
}

function syncSelectionUI() {
    const modeBtn = document.getElementById('selectModeBtn');
    const bottomBar = document.getElementById('bottomSelectionBar');
    const countBadge = document.getElementById('selectedCountBadge');
    const toggleAllBtn = document.getElementById('toggleSelectAllBtn');
    const studySelBtn = document.getElementById('studySelectedBtn');
    const favBtn = document.getElementById('bulkFavBtn');
    const moveBtn = document.getElementById('bulkMoveBtn');
    const delBtn = document.getElementById('bulkDeleteBtn');

    if (modeBtn) {
        if (isSelectMode) {
            modeBtn.classList.add('is-selecting');
            modeBtn.textContent = '✕ Cancel Selection';
        } else {
            modeBtn.classList.remove('is-selecting');
            modeBtn.textContent = '☑ Select';
        }
    }

    if (!bottomBar) return;
    bottomBar.classList.toggle('active', isSelectMode);

    if (!isSelectMode) {
        refreshLang();
        return;
    }

    const count = selectedCardIndices.size;
    const hasSelection = count > 0;

    if (countBadge) {
        countBadge.textContent = isMyanmar() ? `${count} ခု ရွေးထားသည်` : `${count} selected`;
    }
    if (studySelBtn) {
        studySelBtn.textContent = isMyanmar() ? `▶ လေ့လာမည် (${count})` : `▶ Study (${count})`;
        studySelBtn.disabled = !hasSelection;
    }
    if (favBtn) favBtn.disabled = !hasSelection;
    if (moveBtn) moveBtn.disabled = !hasSelection;
    if (delBtn) delBtn.disabled = !hasSelection;

    const visibleIndices = getFilteredCardItems().map(item => item.originalIndex);
    if (toggleAllBtn) {
        toggleAllBtn.disabled = visibleIndices.length === 0;
        const allVisibleSelected = visibleIndices.length > 0 && visibleIndices.every(idx => selectedCardIndices.has(idx));
        toggleAllBtn.textContent = allVisibleSelected ? 'Unselect All' : 'Select All';
    }

    const set = sets.find(s => s.id === currentSetId);
    if (favBtn && hasSelection && set) {
        const selectedCards = Array.from(selectedCardIndices).map(i => set.cards[i]).filter(Boolean);
        const allAlreadyFav = selectedCards.length > 0 && selectedCards.every(c => c.favorite);
        favBtn.textContent = allAlreadyFav ? '♡ Unfavorite' : '♥ Favorite';
    } else if (favBtn) {
        favBtn.textContent = '♥ Favorite';
    }

    refreshLang();
}

function bulkToggleFavorite() {
    const set = sets.find(s => s.id === currentSetId);
    if (!set || selectedCardIndices.size === 0) return;

    const indices = Array.from(selectedCardIndices);
    const allAlreadyFav = indices.every(i => set.cards[i] && set.cards[i].favorite);
    const nextFavState = !allAlreadyFav;

    indices.forEach(i => {
        if (set.cards[i]) {
            set.cards[i].favorite = nextFavState;
        }
    });

    saveDB();
    renderCardsList();
    syncSelectionUI();
}

async function bulkDeleteCards() {
    const set = sets.find(s => s.id === currentSetId);
    if (!set || selectedCardIndices.size === 0) return;

    const count = selectedCardIndices.size;
    const msg = isMyanmar()
        ? `ရွေးထားသော ကတ် ${count} ခုကို ဖျက်မည်မှာ သေချာပါသလား?`
        : `Delete ${count} selected card${count > 1 ? 's' : ''}?`;
    if (!(await appConfirm(msg))) return;

    set.cards = set.cards.filter((_, idx) => !selectedCardIndices.has(idx));
    selectedCardIndices.clear();
    saveDB();
    renderCardsList();
    syncSelectionUI();
}

function openMoveCardsModal() {
    if (selectedCardIndices.size === 0) return;
    const otherSets = sets.filter(s => s.id !== currentSetId);
    const selectEl = document.getElementById('targetSetSelect');
    const subtitleEl = document.getElementById('moveModalSubtitle');

    if (otherSets.length === 0) {
        alert(isMyanmar() ? 'ကတ်များ ရွှေ့ရန် အခြားအစုတစ်ခု အရင်ဖန်တီးပါ။' : 'Create another set first before moving cards.');
        return;
    }

    const count = selectedCardIndices.size;
    subtitleEl.textContent = isMyanmar()
        ? `ရွေးထားသော ကတ် ${count} ခုကို ရွှေ့မည်`
        : `Moving ${count} selected card${count > 1 ? 's' : ''}`;

    selectEl.innerHTML = otherSets
        .map(s => `<option value="${s.id}">${escapeHtml(s.title)} (${s.cards.length})</option>`)
        .join('');

    document.getElementById('move-cards-modal').classList.add('active');
    refreshLang();
}

function closeMoveCardsModal() {
    document.getElementById('move-cards-modal').classList.remove('active');
}

function confirmMoveSelectedCards() {
    const targetSetId = Number(document.getElementById('targetSetSelect').value);
    const sourceSet = sets.find(s => s.id === currentSetId);
    const targetSet = sets.find(s => s.id === targetSetId);

    if (!sourceSet || !targetSet || sourceSet.id === targetSet.id || selectedCardIndices.size === 0) {
        closeMoveCardsModal();
        return;
    }

    const cardsToMove = sourceSet.cards.filter((_, idx) => selectedCardIndices.has(idx));
    targetSet.cards.push(...cardsToMove);
    sourceSet.cards = sourceSet.cards.filter((_, idx) => !selectedCardIndices.has(idx));

    selectedCardIndices.clear();
    saveDB();
    closeMoveCardsModal();
    renderCardsList();
    syncSelectionUI();
}

// ==========================================
// 3. MODALS & CREATION/DELETION
// ==========================================

function openStudyModal(sourceType = 'pool') {
    const set = sets.find(s => s.id === currentSetId);
    if (!set) return;

    studySourceType = sourceType;
    const poolSection = document.getElementById('studyPoolSection');
    const selectedNotice = document.getElementById('selectedPoolNotice');
    const selectedBanner = document.getElementById('selectedPoolBannerText');

    if (sourceType === 'selected') {
        const count = selectedCardIndices.size;
        if (count === 0) {
            alert(isMyanmar() ? 'လေ့လာရန် အနည်းဆုံး ကတ်တစ်ခု ရွေးချယ်ပါ။' : 'Please select at least one card to study.');
            return;
        }
        poolSection.style.display = 'none';
        selectedNotice.style.display = 'block';
        selectedBanner.textContent = isMyanmar()
            ? `"${set.title}" မှ ရွေးထားသော ကတ် ${count} ခုကို လေ့လာနေသည်`
            : `Studying ${count} selected card${count > 1 ? 's' : ''} from "${set.title}"`;
    } else {
        poolSection.style.display = 'block';
        selectedNotice.style.display = 'none';

        const allCount = set.cards.length;
        const notMemCount = set.cards.filter(c => !c.memorized).length;
        const memCount = set.cards.filter(c => c.memorized).length;
        const favCount = set.cards.filter(c => c.favorite).length;

        document.getElementById('poolCountAll').textContent = allCount;
        document.getElementById('poolCountNotMem').textContent = notMemCount;
        document.getElementById('poolCountMem').textContent = memCount;
        document.getElementById('poolCountFav').textContent = favCount;

        let defaultPool = ['all', 'not-memorized', 'memorized'].includes(activeFilter) ? activeFilter : 'all';
        if (getCardsForPool(set, defaultPool).length === 0) {
            defaultPool = allCount > 0 ? 'all' : defaultPool;
        }
        selectedStudyPool = defaultPool;

        document.querySelectorAll('.pool-pill-btn').forEach(btn => {
            const poolKey = btn.getAttribute('data-pool');
            const poolSize = getCardsForPool(set, poolKey).length;
            btn.disabled = poolSize === 0;
            btn.classList.toggle('active', poolKey === selectedStudyPool && poolSize > 0);
        });
    }

    document.getElementById('study-modal').classList.add('active');
    refreshLang();
}

function selectStudyPool(poolKey, btnElem) {
    if (btnElem.disabled) return;
    selectedStudyPool = poolKey;
    document.querySelectorAll('.pool-pill-btn').forEach(b => b.classList.remove('active'));
    btnElem.classList.add('active');
}

function getCardsForPool(set, poolKey) {
    if (!set || !Array.isArray(set.cards)) return [];
    if (poolKey === 'not-memorized') return set.cards.filter(c => !c.memorized);
    if (poolKey === 'memorized') return set.cards.filter(c => c.memorized);
    if (poolKey === 'favorites') return set.cards.filter(c => c.favorite);
    return [...set.cards];
}

function closeStudyModal() { document.getElementById('study-modal').classList.remove('active'); }
function openCreateSetModal() { document.getElementById('create-set-modal').classList.add('active'); refreshLang(); }
function closeCreateSetModal() { document.getElementById('create-set-modal').classList.remove('active'); }

function createNewSet() {
    const title = document.getElementById('new-set-title').value.trim();
    const desc = document.getElementById('new-set-desc').value.trim();
    if (!title) { alert('Please enter a set title'); return; }

    sets.push({
        id: Date.now(),
        title,
        description: desc,
        cards: [{ front: "Sample Front", back: "Sample Back", memorized: false, favorite: false }]
    });
    saveDB();
    closeCreateSetModal();
    document.getElementById('new-set-title').value = '';
    document.getElementById('new-set-desc').value = '';
    renderDashboard();
}

async function deleteSet(setId) {
    if ((await appConfirm('Are you sure you want to delete this set?'))) {
        sets = sets.filter(s => s.id !== setId);
        if (currentSetId === setId) {
            currentSetId = null;
            resetSelectionState();
        }
        saveDB();
        renderDashboard();
    }
}

// ==========================================
// 4. EDIT CARDS IN A SET
// ==========================================

function openEditCards() {
    resetSelectionState();
    const set = sets.find(s => s.id === currentSetId);
    const container = document.getElementById('edit-cards-container');
    container.innerHTML = set.cards.map((c) => `
        <div class="card-row-edit" data-memorized="${c.memorized}" data-favorite="${Boolean(c.favorite)}">
            <input type="text" placeholder="Front (Term)" value="${escapeHtml(c.front)}" class="edit-front">
            <input type="text" placeholder="Back (Answer)" value="${escapeHtml(c.back)}" class="edit-back">
            <button type="button" class="btn" style="color:var(--danger); background:none;" onclick="this.parentElement.remove()">✕</button>
        </div>
    `).join('');
    showView('edit-view');
}

function addNewCardRow() {
    const container = document.getElementById('edit-cards-container');
    const div = document.createElement('div');
    div.className = 'card-row-edit';
    div.setAttribute('data-memorized', 'false');
    div.setAttribute('data-favorite', 'false');
    div.innerHTML = `
        <input type="text" placeholder="Front (Term)" class="edit-front">
        <input type="text" placeholder="Back (Answer)" class="edit-back">
        <button type="button" class="btn" style="color:var(--danger); background:none;" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
    refreshLang();
}

function saveEditedCards() {
    const set = sets.find(s => s.id === currentSetId);
    const rows = document.querySelectorAll('#edit-cards-container .card-row-edit');
    let newCards = [];

    rows.forEach(row => {
        const frontInput = row.querySelector('.edit-front');
        const backInput = row.querySelector('.edit-back');
        const wasMemorized = row.getAttribute('data-memorized') === 'true';
        const wasFavorite = row.getAttribute('data-favorite') === 'true';
        if (frontInput && backInput) {
            const front = frontInput.value.trim();
            const back = backInput.value.trim();
            if (front || back) {
                newCards.push({ front, back, memorized: wasMemorized, favorite: wasFavorite });
            }
        }
    });

    set.cards = newCards;
    saveDB();
    openSetDetail(currentSetId);
}

// ==========================================
// 5. QUIZ ENGINE & MODES
// ==========================================

function startQuiz(mode, customCards = null) {
    const set = sets.find(s => s.id === currentSetId);
    if (!set) return;

    let cardsToStudy = [];
    if (customCards) {
        cardsToStudy = [...customCards];
    } else if (studySourceType === 'selected') {
        cardsToStudy = Array.from(selectedCardIndices)
            .sort((a, b) => a - b)
            .map(idx => set.cards[idx])
            .filter(Boolean);
    } else {
        cardsToStudy = getCardsForPool(set, selectedStudyPool);
    }

    if (cardsToStudy.length === 0) {
        alert(isMyanmar() ? 'ဤရွေးချယ်မှုတွင် လေ့လာရန် ကတ်မရှိပါ!' : 'There are no cards in this selection to study!');
        return;
    }

    closeStudyModal();
    hideBottomSelectionBar();
    quizIndex = 0;
    quizMode = mode;
    correctCount = 0;
    incorrectCount = 0;
    incorrectCardsList = [];
    sessionCards = cardsToStudy;
    showView('quiz-view');

    if (mode === 'flashcard') renderFlashcardQuiz();
    else if (mode === 'mc') renderMultipleChoiceQuiz();
    else if (mode === 'type') renderTypeQuiz();
    else if (mode === 'matching') renderMatchingQuiz();
}

function renderQuizSummary() {
    const total = sessionCards.length;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const arena = document.getElementById('quiz-arena');
    arena.innerHTML = `
        <div style="max-width: 450px; margin: 0 auto; text-align: center;">
            <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">⭐</div>
            <h2>Good Effort!</h2>
            <p style="color: var(--text-muted); margin-bottom: 1.5rem; font-size: 0.95rem;">You completed your review session.</p>
            
            <div style="font-size: 2.5rem; font-weight: bold; color: var(--accent); margin-bottom: 1.5rem;">
                ${percentage}%
            </div>

            <div style="border-top: 1px solid var(--card-border); border-bottom: 1px solid var(--card-border); padding: 1rem 0; margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-weight: 500;">
                    <span>Correct</span>
                    <span style="color: var(--success);">${correctCount}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-weight: 500;">
                    <span>Incorrect</span>
                    <span style="color: var(--danger);">${incorrectCount}</span>
                </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                ${incorrectCardsList.length > 0 ? `<button class="btn btn-primary" style="width: 100%; padding: 0.8rem;" onclick="repeatMistakes()">${isMyanmar() ? `မှားခဲ့သည်များ ပြန်လေ့ကျင့်မည် (${incorrectCardsList.length})` : `Repeat Mistakes (${incorrectCardsList.length})`}</button>` : ''}
                <button class="btn btn-secondary" style="width: 100%; padding: 0.8rem;" onclick="startQuiz('${quizMode}')">Repeat Cards</button>
                <button class="btn btn-secondary" style="width: 100%; padding: 0.8rem;" onclick="openSetDetail(${currentSetId})">Finish</button>
            </div>
        </div>
    `;
    refreshLang();
}

function repeatMistakes() {
    startQuiz(quizMode, incorrectCardsList);
}

function renderFlashcardQuiz() {
    if (quizIndex >= sessionCards.length) {
        renderQuizSummary();
        return;
    }
    const card = sessionCards[quizIndex];
    const arena = document.getElementById('quiz-arena');
    arena.innerHTML = `
        <p style="color:var(--text-muted); margin-bottom:0.5rem;">Card ${quizIndex + 1} of ${sessionCards.length}</p>
        <div class="flashcard-box" onclick="this.firstElementChild.classList.toggle('flipped')">
            <div class="flashcard-inner">
                <div class="fc-face fc-front">${escapeHtml(card.front)}</div>
                <div class="fc-face fc-back">${escapeHtml(card.back)}</div>
            </div>
        </div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1rem;">Click card to flip</p>
        <div class="flashcard-actions">
            <button class="fc-btn-bad" onclick="rateCard(false)">Bad</button>
            <button class="fc-btn-good" onclick="rateCard(true)">Good</button>
        </div>
    `;
    refreshLang();
}

function rateCard(isGood) {
    const card = sessionCards[quizIndex];
    const set = sets.find(s => s.id === currentSetId);
    const target = set.cards.find(c => c.front === card.front && c.back === card.back);
    if (target) target.memorized = isGood;
    saveDB();

    if (isGood) {
        correctCount++;
    } else {
        incorrectCount++;
        if (!incorrectCardsList.includes(card)) incorrectCardsList.push(card);
    }

    quizIndex++;
    renderFlashcardQuiz();
}

function renderMultipleChoiceQuiz() {
    if (quizIndex >= sessionCards.length) {
        renderQuizSummary();
        return;
    }
    const currentCard = sessionCards[quizIndex];
    const set = sets.find(s => s.id === currentSetId);

    let options = [currentCard.back];
    while (options.length < 4 && options.length < set.cards.length) {
        let randomCard = set.cards[Math.floor(Math.random() * set.cards.length)];
        if (!options.includes(randomCard.back)) options.push(randomCard.back);
    }
    options.sort(() => Math.random() - 0.5);

    const arena = document.getElementById('quiz-arena');
    arena.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <div style="width: 100%; background: var(--line); height: 6px; border-radius: 3px; overflow: hidden;">
                <div style="background: var(--accent); width: ${((quizIndex) / sessionCards.length) * 100}%; height: 100%;"></div>
            </div>
            <span style="color:var(--text-muted); font-size: 0.85rem; margin-left: 1rem; white-space: nowrap;">${quizIndex + 1} / ${sessionCards.length}</span>
        </div>
        <h2 style="margin: 1.5rem 0;">What is the definition of: <br><span style="color:var(--accent);">${escapeHtml(currentCard.front)}</span></h2>
        <div class="mc-options" id="mc-options-list">
            ${options.map((opt, idx) => `
                <button class="mc-btn" onclick="checkMC(this, '${escapeHtml(opt).replace(/'/g, "\\'")}', '${escapeHtml(currentCard.back).replace(/'/g, "\\'")}')">
                    <span class="mc-number">${idx + 1}</span>
                    <span>${escapeHtml(opt)}</span>
                </button>
            `).join('')}
        </div>
    `;
    refreshLang();
}

function checkMC(btnElem, selected, correct) {
    const buttons = document.querySelectorAll('.mc-btn');
    buttons.forEach(b => b.style.pointerEvents = 'none');

    if (selected === correct) {
        btnElem.classList.add('correct');
        correctCount++;
        setTimeout(() => {
            quizIndex++;
            renderMultipleChoiceQuiz();
        }, 800);
    } else {
        btnElem.classList.add('incorrect');
        incorrectCount++;
        if (!incorrectCardsList.includes(sessionCards[quizIndex])) incorrectCardsList.push(sessionCards[quizIndex]);

        buttons.forEach(b => {
            if (b.textContent.includes(correct)) {
                b.classList.add('correct');
            }
        });

        const arena = document.getElementById('quiz-arena');
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary';
        nextBtn.style.marginTop = '1.5rem';
        nextBtn.style.width = '100%';
        nextBtn.innerText = isMyanmar() ? 'နားလည်ပါပြီ၊ ဆက်သွားမည်' : 'Got it, Continue';
        nextBtn.onclick = () => {
            quizIndex++;
            renderMultipleChoiceQuiz();
        };
        arena.appendChild(nextBtn);
    }
}

function renderTypeQuiz() {
    if (quizIndex >= sessionCards.length) {
        renderQuizSummary();
        return;
    }
    const currentCard = sessionCards[quizIndex];
    const arena = document.getElementById('quiz-arena');
    arena.innerHTML = `
        <p style="color:var(--text-muted); margin-bottom:0.5rem;">Card ${quizIndex + 1} of ${sessionCards.length}</p>
        <h2 style="margin: 1.5rem 0;">Type the answer for: <br><span style="color:var(--accent);">${escapeHtml(currentCard.front)}</span></h2>
        <div style="margin-top: 1.5rem;">
            <input type="text" id="type-answer-input" class="card-row-edit" style="width: 100%; font-size: 1.1rem; text-align: center;" placeholder="Type your answer here..." autofocus>
            <button class="btn btn-primary" style="width: 100%; padding: 0.8rem; margin-top: 1rem;" onclick="checkTypeAnswer()">Submit Answer</button>
        </div>
        <div id="type-feedback" style="margin-top: 1rem; font-weight: 600;"></div>
    `;

    document.getElementById('type-answer-input').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') checkTypeAnswer();
    });
    refreshLang();
}

function checkTypeAnswer() {
    const inputVal = document.getElementById('type-answer-input').value.trim();
    const currentCard = sessionCards[quizIndex];
    const feedback = document.getElementById('type-feedback');

    if (inputVal.toLowerCase() === currentCard.back.trim().toLowerCase()) {
        correctCount++;
        feedback.style.color = 'var(--success)';
        feedback.innerText = isMyanmar() ? 'မှန်ပါသည်! 🎉' : 'Correct! 🎉';
        setTimeout(() => {
            quizIndex++;
            renderTypeQuiz();
        }, 800);
    } else {
        incorrectCount++;
        if (!incorrectCardsList.includes(currentCard)) incorrectCardsList.push(currentCard);
        feedback.style.color = 'var(--danger)';
        feedback.innerHTML = isMyanmar()
            ? `မှားပါသည်။ အဖြေမှန်မှာ: <strong>${escapeHtml(currentCard.back)}</strong>`
            : `Incorrect. The correct answer was: <strong>${escapeHtml(currentCard.back)}</strong>`;

        const arena = document.getElementById('quiz-arena');
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary';
        nextBtn.style.marginTop = '1rem';
        nextBtn.style.width = '100%';
        nextBtn.innerText = isMyanmar() ? 'နားလည်ပါပြီ၊ ဆက်သွားမည်' : 'Got it, Continue';
        nextBtn.onclick = () => {
            quizIndex++;
            renderTypeQuiz();
        };
        arena.appendChild(nextBtn);
    }
}

function renderMatchingQuiz() {
    let terms = [...sessionCards].sort(() => Math.random() - 0.5);
    let definitions = [...sessionCards].sort(() => Math.random() - 0.5);

    const arena = document.getElementById('quiz-arena');
    arena.innerHTML = `
        <h3>Match Terms and Definitions</h3>
        <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1rem;">Click a term, then click its matching definition.</p>
        <div class="matching-grid" id="matching-grid-area">
            <div>
                <h4 style="margin-bottom:0.5rem; color:var(--text-muted);">Terms</h4>
                ${terms.map((c) => `<div class="match-box term-box" data-val="${escapeHtml(c.back)}" onclick="selectTerm(this, '${escapeHtml(c.back)}')">${escapeHtml(c.front)}</div>`).join('')}
            </div>
            <div>
                <h4 style="margin-bottom:0.5rem; color:var(--text-muted);">Definitions</h4>
                ${definitions.map((c) => `<div class="match-box def-box" data-val="${escapeHtml(c.back)}" onclick="selectDef(this, '${escapeHtml(c.back)}')">${escapeHtml(c.back)}</div>`).join('')}
            </div>
        </div>
    `;
    refreshLang();
}

function selectTerm(elem, val) {
    document.querySelectorAll('.term-box').forEach(e => e.classList.remove('selected'));
    elem.classList.add('selected');
    activeTermElem = elem;
    activeTermVal = val;
}

function selectDef(elem, val) {
    if (!activeTermElem) {
        alert(isMyanmar() ? 'ဘယ်ဘက်မှ စကားလုံးတစ်ခုကို အရင်ရွေးချယ်ပါ!' : 'Please select a term on the left first!');
        return;
    }

    if (activeTermVal === val) {
        correctCount++;
        activeTermElem.style.background = 'var(--success-bg)';
        activeTermElem.style.borderColor = 'var(--success)';
        activeTermElem.style.color = '#166534';
        elem.style.background = 'var(--success-bg)';
        elem.style.borderColor = 'var(--success)';
        elem.style.color = '#166534';

        setTimeout(() => {
            activeTermElem.style.visibility = 'hidden';
            elem.style.visibility = 'hidden';
            activeTermElem = null;
            activeTermVal = null;

            const visibleTerms = Array.from(document.querySelectorAll('.term-box')).filter(el => el.style.visibility !== 'hidden');
            if (visibleTerms.length === 0) {
                setTimeout(() => {
                    renderQuizSummary();
                }, 300);
            }
        }, 300);
    } else {
        incorrectCount++;
        activeTermElem.classList.add('incorrect');
        elem.classList.add('incorrect');

        setTimeout(() => {
            activeTermElem.classList.remove('selected', 'incorrect');
            elem.classList.remove('incorrect');
            activeTermElem = null;
            activeTermVal = null;
        }, 500);
    }
}

// ==========================================
// 6. HELPER FUNCTIONS
// ==========================================

function escapeHtml(text) {
    if (!text) return '';
    return text.toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

renderDashboard();