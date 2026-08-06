/**
 * Netflix Content Visualization - Main Application Coordinator
 */

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Load Dataset
    const success = await window.dataManager.loadData();
    if (!success) {
        alert('Failed to load dataset files. Please verify data/netflix_titles.json exists.');
        return;
    }

    // 2. Initialize UI Components & Charts
    initDropdowns();
    updateKPICards();
    window.chartEngine.renderAllCharts();
    initRecommenderSelector();
    renderRecommendations();
    renderCatalog();

    // 3. Bind Event Listeners
    bindFilterEvents();
    bindCatalogControls();
    bindModalEvents();
});

/* Initialize Dynamic Select Options */
function initDropdowns() {
    const genreSelect = document.getElementById('filter-genre');
    window.dataManager.genresList.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g;
        opt.textContent = g;
        genreSelect.appendChild(opt);
    });

    const ratingSelect = document.getElementById('filter-rating');
    window.dataManager.ratingsList.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r;
        opt.textContent = r;
        ratingSelect.appendChild(opt);
    });

    const countrySelect = document.getElementById('filter-country');
    window.dataManager.countriesList.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        countrySelect.appendChild(opt);
    });
}

/* Update Metric Header & KPI Cards */
function updateKPICards() {
    const dm = window.dataManager;
    const filtered = dm.filteredData;
    const total = filtered.length;

    document.getElementById('header-total-count').textContent = `${total} Titles Loaded`;
    document.getElementById('kpi-total-val').textContent = total.toLocaleString();

    // Type Split KPI
    const split = dm.getTypeSplitData();
    const moviePct = total > 0 ? ((split.movies / total) * 100).toFixed(0) : 0;
    const tvPct = total > 0 ? ((split.tvShows / total) * 100).toFixed(0) : 0;
    document.getElementById('kpi-split-val').textContent = `${moviePct}% / ${tvPct}%`;
    document.getElementById('kpi-split-sub').textContent = `${split.movies} Movies, ${split.tvShows} TV Shows`;

    // Country KPI
    const topC = dm.getCountryData(1);
    const countryName = topC.labels[0] || '-';
    document.getElementById('kpi-country-val').textContent = countryName;
    document.getElementById('kpi-country-sub').textContent = `${topC.data[0] || 0} production titles`;

    // Avg Movie Duration KPI
    const movieRuntimes = filtered
        .filter(d => d.type === 'Movie')
        .map(d => {
            const m = (d.duration || '').match(/\d+/);
            return m ? parseInt(m[0]) : null;
        })
        .filter(Boolean);

    const avgRuntime = movieRuntimes.length > 0 
        ? Math.round(movieRuntimes.reduce((a, b) => a + b, 0) / movieRuntimes.length)
        : 0;

    document.getElementById('kpi-duration-val').textContent = `${avgRuntime} min`;

    // Top Rating KPI
    const topR = dm.getRatingData();
    document.getElementById('kpi-rating-val').textContent = topR.labels[0] || '-';
    document.getElementById('kpi-rating-sub').textContent = `${topR.data[0] || 0} classified items`;
}

/* Bind Filter Controls */
function bindFilterEvents() {
    const dm = window.dataManager;
    const searchInput = document.getElementById('search-input');
    const clearBtn = document.getElementById('btn-clear-search');

    searchInput.addEventListener('input', (e) => {
        dm.filters.search = e.target.value;
        clearBtn.classList.toggle('hidden', !e.target.value);
        triggerFilterUpdate();
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        dm.filters.search = '';
        clearBtn.classList.add('hidden');
        triggerFilterUpdate();
    });

    document.getElementById('filter-type').addEventListener('change', (e) => {
        dm.filters.type = e.target.value;
        triggerFilterUpdate();
    });

    document.getElementById('filter-genre').addEventListener('change', (e) => {
        dm.filters.genre = e.target.value;
        triggerFilterUpdate();
    });

    document.getElementById('filter-rating').addEventListener('change', (e) => {
        dm.filters.rating = e.target.value;
        triggerFilterUpdate();
    });

    document.getElementById('filter-country').addEventListener('change', (e) => {
        dm.filters.country = e.target.value;
        triggerFilterUpdate();
    });

    const yearMinInput = document.getElementById('filter-year-min');
    const yearMaxInput = document.getElementById('filter-year-max');
    const yearDisplay = document.getElementById('year-range-display');

    function updateYearFilters() {
        let minVal = parseInt(yearMinInput.value);
        let maxVal = parseInt(yearMaxInput.value);
        if (minVal > maxVal) {
            [minVal, maxVal] = [maxVal, minVal];
        }
        dm.filters.yearMin = minVal;
        dm.filters.yearMax = maxVal;
        yearDisplay.textContent = `${minVal} - ${maxVal}`;
        triggerFilterUpdate();
    }

    yearMinInput.addEventListener('input', updateYearFilters);
    yearMaxInput.addEventListener('input', updateYearFilters);

    document.getElementById('btn-reset-filters').addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.classList.add('hidden');
        document.getElementById('filter-type').value = 'ALL';
        document.getElementById('filter-genre').value = 'ALL';
        document.getElementById('filter-rating').value = 'ALL';
        document.getElementById('filter-country').value = 'ALL';
        yearMinInput.value = 1980;
        yearMaxInput.value = 2025;
        yearDisplay.textContent = '1980 - 2025';

        dm.filters.search = '';
        dm.filters.type = 'ALL';
        dm.filters.genre = 'ALL';
        dm.filters.rating = 'ALL';
        dm.filters.country = 'ALL';
        dm.filters.yearMin = 1980;
        dm.filters.yearMax = 2025;

        triggerFilterUpdate();
    });
}

function triggerFilterUpdate() {
    window.dataManager.applyFilters();
    updateKPICards();
    window.chartEngine.updateAllCharts();
    renderCatalog();
}

/* AI Content Recommender Selector */
function initRecommenderSelector() {
    const select = document.getElementById('rec-target-select');
    select.innerHTML = '';

    // Show popular seeds or titles
    const dataset = window.dataManager.dataset;
    dataset.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.show_id;
        opt.textContent = `[${item.type}] ${item.title}`;
        select.appendChild(opt);
    });

    select.addEventListener('change', () => {
        renderRecommendations();
    });

    document.getElementById('btn-run-recommender-scroll').addEventListener('click', () => {
        document.getElementById('ai-recommender-section').scrollIntoView({ behavior: 'smooth' });
    });
}

function renderRecommendations() {
    const select = document.getElementById('rec-target-select');
    const targetShowId = select.value || 's1';
    const recs = window.dataManager.getRecommendations(targetShowId, 5);

    const container = document.getElementById('recommendations-output');
    container.innerHTML = '';

    recs.forEach(rec => {
        const pct = (rec.similarity * 100).toFixed(0);
        const card = document.createElement('div');
        card.className = 'recommendation-card';
        card.innerHTML = `
            <div class="sim-score-badge"><i class="fa-solid fa-bolt"></i> ${pct}% Match</div>
            <div class="rec-type-badge">${rec.item.type}</div>
            <div class="rec-card-title">${rec.item.title}</div>
            <div class="rec-card-genres"><i class="fa-solid fa-tags"></i> ${rec.item.listed_in}</div>
            <div class="rec-card-desc">${rec.item.description}</div>
        `;
        card.addEventListener('click', () => openContentModal(rec.item));
        container.appendChild(card);
    });
}

/* Catalog Grid & Table Renderer */
function bindCatalogControls() {
    const dm = window.dataManager;

    document.getElementById('sort-select').addEventListener('change', (e) => {
        dm.filters.sort = e.target.value;
        triggerFilterUpdate();
    });

    const gridBtn = document.getElementById('view-grid-btn');
    const tableBtn = document.getElementById('view-table-btn');
    const gridContainer = document.getElementById('catalog-grid-container');
    const tableContainer = document.getElementById('catalog-table-container');

    gridBtn.addEventListener('click', () => {
        gridBtn.classList.add('active');
        tableBtn.classList.remove('active');
        gridContainer.classList.remove('hidden');
        tableContainer.classList.add('hidden');
    });

    tableBtn.addEventListener('click', () => {
        tableBtn.classList.add('active');
        gridBtn.classList.remove('active');
        tableContainer.classList.remove('hidden');
        gridContainer.classList.add('hidden');
    });

    // Pagination buttons
    document.getElementById('btn-prev-page').addEventListener('click', () => {
        if (dm.filters.page > 1) {
            dm.filters.page--;
            renderCatalog();
        }
    });

    document.getElementById('btn-next-page').addEventListener('click', () => {
        if (dm.filters.page < dm.getTotalPages()) {
            dm.filters.page++;
            renderCatalog();
        }
    });
}

function renderCatalog() {
    const dm = window.dataManager;
    const pageData = dm.getPaginatedData();
    const totalCount = dm.filteredData.length;

    document.getElementById('catalog-count').textContent = `Showing ${totalCount} titles`;

    // 1. Grid View
    const gridContainer = document.getElementById('catalog-grid-container');
    gridContainer.innerHTML = '';

    pageData.forEach(item => {
        const card = document.createElement('div');
        card.className = 'content-card';
        
        const typeClass = item.type === 'Movie' ? 'type-movie' : 'type-tv';
        const rating = item.rating || 'NR';
        const imdb = item.imdb_score ? `<i class="fa-solid fa-star"></i> ${item.imdb_score}` : '';

        card.innerHTML = `
            <div class="poster-box">
                <div class="poster-badge-row">
                    <span class="type-pill ${typeClass}">${item.type}</span>
                    <span class="rating-pill">${rating}</span>
                </div>
                <div class="poster-title">${item.title}</div>
            </div>
            <div class="card-details">
                <div class="meta-row">
                    <span>${item.release_year} • ${item.duration}</span>
                    <span class="imdb-score">${imdb}</span>
                </div>
                <div class="genre-tags">${item.listed_in}</div>
                <div class="card-desc">${item.description}</div>
            </div>
        `;

        card.addEventListener('click', () => openContentModal(item));
        gridContainer.appendChild(card);
    });

    // 2. Table View
    const tableBody = document.getElementById('catalog-table-body');
    tableBody.innerHTML = '';

    pageData.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${item.title}</strong></td>
            <td><span class="type-pill ${item.type === 'Movie' ? 'type-movie' : 'type-tv'}">${item.type}</span></td>
            <td>${item.release_year}</td>
            <td>${item.rating}</td>
            <td>${item.duration}</td>
            <td class="imdb-score"><i class="fa-solid fa-star"></i> ${item.imdb_score}</td>
            <td>${item.country}</td>
            <td><button class="btn btn-outline" style="padding:4px 8px; font-size:12px;">Details</button></td>
        `;
        tr.addEventListener('click', () => openContentModal(item));
        tableBody.appendChild(tr);
    });

    // 3. Pagination Controls
    const totalPages = dm.getTotalPages();
    const currentPage = dm.filters.page;

    document.getElementById('pagination-info').textContent = `Page ${currentPage} of ${totalPages}`;
    document.getElementById('btn-prev-page').disabled = (currentPage === 1);
    document.getElementById('btn-next-page').disabled = (currentPage === totalPages);

    const pageNumbersContainer = document.getElementById('page-numbers-container');
    pageNumbersContainer.innerHTML = '';

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);

    for (let p = startPage; p <= endPage; p++) {
        const pageBtn = document.createElement('div');
        pageBtn.className = `page-num ${p === currentPage ? 'active' : ''}`;
        pageBtn.textContent = p;
        pageBtn.addEventListener('click', () => {
            dm.filters.page = p;
            renderCatalog();
        });
        pageNumbersContainer.appendChild(pageBtn);
    }
}

/* Modal Drawer Functions */
function bindModalEvents() {
    const modal = document.getElementById('content-modal');
    const closeBtn = document.getElementById('modal-close-btn');

    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
}

function openContentModal(item) {
    const modal = document.getElementById('content-modal');
    const body = document.getElementById('modal-content-body');

    // Get Recommendations for this modal item
    const recs = window.dataManager.getRecommendations(item.show_id, 3);
    const recsHtml = recs.map(r => `
        <div class="recommendation-card" onclick="openContentModalById('${r.item.show_id}')" style="margin-bottom:8px;">
            <div class="sim-score-badge">${(r.similarity*100).toFixed(0)}% Match</div>
            <div class="rec-card-title" style="font-size:14px;">${r.item.title}</div>
            <div class="rec-card-genres">${r.item.listed_in}</div>
        </div>
    `).join('');

    body.innerHTML = `
        <div class="modal-banner">
            <div class="modal-banner-content">
                <span class="type-pill ${item.type === 'Movie' ? 'type-movie' : 'type-tv'}">${item.type}</span>
                <h2>${item.title}</h2>
                <div class="modal-meta-bar">
                    <span class="imdb-score"><i class="fa-solid fa-star"></i> ${item.imdb_score} / 10 (${item.votes ? item.votes.toLocaleString() : 0} votes)</span>
                    <span>•</span>
                    <span>${item.release_year}</span>
                    <span>•</span>
                    <span class="rating-pill">${item.rating}</span>
                    <span>•</span>
                    <span>${item.duration}</span>
                </div>
            </div>
        </div>

        <div class="modal-details-grid">
            <div class="modal-main-info">
                <p><strong>Overview:</strong><br>${item.description}</p>
                <div class="meta-spec-list">
                    <div class="meta-spec-item">
                        <strong>Genres / Categories:</strong>
                        <span>${item.listed_in}</span>
                    </div>
                    <div class="meta-spec-item">
                        <strong>Director:</strong>
                        <span>${item.director || 'N/A'}</span>
                    </div>
                    <div class="meta-spec-item">
                        <strong>Cast:</strong>
                        <span>${item.cast || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div class="modal-sidebar-info">
                <div class="meta-spec-list">
                    <div class="meta-spec-item">
                        <strong>Country of Origin:</strong>
                        <span>${item.country}</span>
                    </div>
                    <div class="meta-spec-item">
                        <strong>Date Added to Netflix:</strong>
                        <span>${item.date_added}</span>
                    </div>
                    <div class="meta-spec-item">
                        <strong>Content ID:</strong>
                        <span><code>${item.show_id}</code></span>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal-recs-section">
            <h4><i class="fa-solid fa-robot"></i> More Like This (TF-IDF Similarity):</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
                ${recsHtml}
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
}

function openContentModalById(showId) {
    const item = window.dataManager.dataset.find(d => d.show_id === showId);
    if (item) openContentModal(item);
}
