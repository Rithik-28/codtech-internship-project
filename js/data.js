/**
 * Netflix Content Visualization - Data Management & ML Similarity Engine
 */

class NetflixDataManager {
    constructor() {
        self = this;
        this.dataset = [];
        this.filteredData = [];
        this.edaSummary = null;
        this.tfidfVectors = [];
        this.genresList = [];
        this.ratingsList = [];
        this.countriesList = [];
        
        // Active Filter State
        this.filters = {
            search: '',
            type: 'ALL',
            genre: 'ALL',
            rating: 'ALL',
            country: 'ALL',
            yearMin: 1980,
            yearMax: 2025,
            sort: 'rating_desc',
            page: 1,
            pageSize: 12
        };
    }

    async loadData() {
        try {
            const response = await fetch('data/netflix_titles.json');
            this.dataset = await response.json();
            
            // Try fetching EDA summary if available
            try {
                const edaRes = await fetch('data/eda_summary.json');
                this.edaSummary = await edaRes.json();
            } catch (e) {
                console.warn('EDA Summary file not loaded, fallback to runtime metrics.');
            }
            
            this.extractMetadataOptions();
            this.computeTfidfVectors();
            this.applyFilters();
            return true;
        } catch (error) {
            console.error('Error loading dataset:', error);
            return false;
        }
    }

    extractMetadataOptions() {
        const genreSet = new Set();
        const ratingSet = new Set();
        const countrySet = new Set();

        this.dataset.forEach(item => {
            if (item.listed_in) {
                item.listed_in.split(',').forEach(g => genreSet.add(g.trim()));
            }
            if (item.rating) ratingSet.add(item.rating.trim());
            if (item.country) countrySet.add(item.country.trim());
        });

        this.genresList = Array.from(genreSet).sort();
        this.ratingsList = Array.from(ratingSet).sort();
        this.countriesList = Array.from(countrySet).sort();
    }

    /* Client-side TF-IDF Similarity Calculation */
    computeTfidfVectors() {
        const numDocs = this.dataset.length;
        const stopwords = new Set([
            'a','about','above','after','again','against','all','am','an','and','any','are','aren','as','at','be','because','been',
            'before','being','below','between','both','but','by','can','could','did','do','does','doing','down','during','each',
            'few','for','from','further','had','has','have','having','he','her','here','hers','herself','him','himself','his','how',
            'i','if','in','into','is','it','its','itself','just','me','more','most','my','myself','no','nor','not','of','off','on',
            'once','only','or','other','our','ours','ourselves','out','over','own','s','same','she','should','so','some','such',
            't','than','that','the','their','theirs','them','themselves','then','there','these','they','this','those','through',
            'to','too','under','until','up','very','was','we','were','what','when','where','which','while','who','whom','why','will','with','you','your'
        ]);

        // Tokenize document strings
        const docTokens = this.dataset.map(item => {
            const rawText = `${item.listed_in || ''} ${item.director || ''} ${item.cast || ''} ${item.description || ''}`;
            const words = rawText.toLowerCase().match(/\b[a-z0-9]+\b/g) || [];
            return words.filter(w => !stopwords.has(w) && w.length > 2);
        });

        // Document Frequency
        const dfCounts = {};
        docTokens.forEach(tokens => {
            const unique = new Set(tokens);
            unique.forEach(t => {
                dfCounts[t] = (dfCounts[t] || 0) + 1;
            });
        });

        // TF-IDF Vectors
        this.tfidfVectors = docTokens.map(tokens => {
            const termCounts = {};
            tokens.forEach(t => termCounts[t] = (termCounts[t] || 0) + 1);

            const vector = {};
            let normSq = 0;

            for (const [term, count] of Object.entries(termCounts)) {
                if (dfCounts[term] >= 2) { // Min frequency threshold
                    const tf = count / tokens.length;
                    const idf = Math.log((1 + numDocs) / (1 + dfCounts[term])) + 1;
                    const tfidf = tf * idf;
                    vector[term] = tfidf;
                    normSq += tfidf * tfidf;
                }
            }

            return {
                vector,
                norm: Math.sqrt(normSq)
            };
        });
    }

    getRecommendations(targetShowId, topN = 5) {
        const targetIdx = this.dataset.findIndex(d => d.show_id === targetShowId);
        if (targetIdx === -1) return [];

        const targetObj = this.tfidfVectors[targetIdx];
        const scores = [];

        this.tfidfVectors.forEach((item, idx) => {
            if (idx === targetIdx) return;
            let dotProduct = 0;

            for (const [term, val] of Object.entries(targetObj.vector)) {
                if (item.vector[term]) {
                    dotProduct += val * item.vector[term];
                }
            }

            const sim = (targetObj.norm > 0 && item.norm > 0) ? dotProduct / (targetObj.norm * item.norm) : 0;
            scores.push({
                item: this.dataset[idx],
                similarity: sim
            });
        });

        scores.sort((a, b) => b.similarity - a.similarity);
        return scores.slice(0, topN);
    }

    applyFilters() {
        let result = this.dataset.filter(item => {
            // Search Query
            if (this.filters.search) {
                const query = this.filters.search.toLowerCase();
                const titleMatch = item.title && item.title.toLowerCase().includes(query);
                const directorMatch = item.director && item.director.toLowerCase().includes(query);
                const castMatch = item.cast && item.cast.toLowerCase().includes(query);
                const descMatch = item.description && item.description.toLowerCase().includes(query);
                if (!titleMatch && !directorMatch && !castMatch && !descMatch) return false;
            }

            // Type Filter
            if (this.filters.type !== 'ALL' && item.type !== this.filters.type) {
                return false;
            }

            // Genre Filter
            if (this.filters.genre !== 'ALL') {
                if (!item.listed_in || !item.listed_in.includes(this.filters.genre)) {
                    return false;
                }
            }

            // Rating Filter
            if (this.filters.rating !== 'ALL' && item.rating !== this.filters.rating) {
                return false;
            }

            // Country Filter
            if (this.filters.country !== 'ALL' && item.country !== this.filters.country) {
                return false;
            }

            // Year Range Filter
            if (item.release_year < this.filters.yearMin || item.release_year > this.filters.yearMax) {
                return false;
            }

            return true;
        });

        // Apply Sorting
        result.sort((a, b) => {
            if (this.filters.sort === 'rating_desc') {
                return (b.imdb_score || 0) - (a.imdb_score || 0);
            } else if (this.filters.sort === 'year_desc') {
                return b.release_year - a.release_year;
            } else if (this.filters.sort === 'year_asc') {
                return a.release_year - b.release_year;
            } else if (this.filters.sort === 'title_asc') {
                return a.title.localeCompare(b.title);
            }
            return 0;
        });

        this.filteredData = result;
        this.filters.page = 1; // Reset to page 1 on filter change
    }

    getPaginatedData() {
        const start = (this.filters.page - 1) * this.filters.pageSize;
        return this.filteredData.slice(start, start + this.filters.pageSize);
    }

    getTotalPages() {
        return Math.ceil(this.filteredData.length / this.filters.pageSize) || 1;
    }

    /* Aggregate Statistics for Charts */
    getTypeSplitData() {
        let movies = 0;
        let tvShows = 0;
        this.filteredData.forEach(d => {
            if (d.type === 'Movie') movies++;
            else if (d.type === 'TV Show') tvShows++;
        });
        return { movies, tvShows, total: movies + tvShows };
    }

    getReleaseTimelineData() {
        const yearCounts = {};
        this.filteredData.forEach(d => {
            const yr = d.release_year;
            if (yr) {
                yearCounts[yr] = (yearCounts[yr] || 0) + 1;
            }
        });
        const sortedYears = Object.keys(yearCounts).sort((a, b) => a - b);
        return {
            labels: sortedYears,
            data: sortedYears.map(y => yearCounts[y])
        };
    }

    getTopGenresData(topN = 8) {
        const counts = {};
        this.filteredData.forEach(d => {
            if (d.listed_in) {
                d.listed_in.split(',').forEach(g => {
                    const genre = g.trim();
                    counts[genre] = (counts[genre] || 0) + 1;
                });
            }
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, topN);
        return {
            labels: sorted.map(s => s[0]),
            data: sorted.map(s => s[1])
        };
    }

    getRatingData() {
        const counts = {};
        this.filteredData.forEach(d => {
            const rating = d.rating || 'Unrated';
            counts[rating] = (counts[rating] || 0) + 1;
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        return {
            labels: sorted.map(s => s[0]),
            data: sorted.map(s => s[1])
        };
    }

    getCountryData(topN = 8) {
        const counts = {};
        this.filteredData.forEach(d => {
            const c = d.country || 'Unknown';
            counts[c] = (counts[c] || 0) + 1;
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, topN);
        return {
            labels: sorted.map(s => s[0]),
            data: sorted.map(s => s[1])
        };
    }
}

// Global Instance
window.dataManager = new NetflixDataManager();
