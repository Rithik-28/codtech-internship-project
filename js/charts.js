/**
 * Netflix Content Visualization - Chart.js Render Engine
 */

class NetflixChartEngine {
    constructor() {
        this.charts = {};
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.color = '#A3A3A8';
    }

    renderAllCharts() {
        this.renderTypeSplitChart();
        this.renderReleaseTimelineChart();
        this.renderTopGenresChart();
        this.renderRatingChart();
        this.renderCountryChart();
    }

    updateAllCharts() {
        this.updateTypeSplitChart();
        this.updateReleaseTimelineChart();
        this.updateTopGenresChart();
        this.updateRatingChart();
        this.updateCountryChart();
    }

    /* 1. Content Type Split Donut Chart */
    renderTypeSplitChart() {
        const ctx = document.getElementById('chart-type-split').getContext('2d');
        const splitData = window.dataManager.getTypeSplitData();

        this.charts.typeSplit = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Movies', 'TV Shows'],
                datasets: [{
                    data: [splitData.movies, splitData.tvShows],
                    backgroundColor: ['#E50914', '#8B5CF6'],
                    borderWidth: 0,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#FFF', padding: 16, font: { weight: '600' } }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const val = context.raw;
                                const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
                                return ` ${context.label}: ${val} (${pct}%)`;
                            }
                        }
                    }
                },
                cutout: '72%'
            }
        });
    }

    updateTypeSplitChart() {
        if (!this.charts.typeSplit) return;
        const splitData = window.dataManager.getTypeSplitData();
        this.charts.typeSplit.data.datasets[0].data = [splitData.movies, splitData.tvShows];
        this.charts.typeSplit.update();
    }

    /* 2. Release Timeline Trends Area/Line Chart */
    renderReleaseTimelineChart() {
        const ctx = document.getElementById('chart-release-timeline').getContext('2d');
        const timeline = window.dataManager.getReleaseTimelineData();

        const gradient = ctx.createLinearGradient(0, 0, 0, 240);
        gradient.addColorStop(0, 'rgba(229, 9, 20, 0.45)');
        gradient.addColorStop(1, 'rgba(229, 9, 20, 0.0)');

        this.charts.releaseTimeline = new Chart(ctx, {
            type: 'line',
            data: {
                labels: timeline.labels,
                datasets: [{
                    label: 'Titles Released',
                    data: timeline.data,
                    borderColor: '#E50914',
                    borderWidth: 3,
                    fill: true,
                    backgroundColor: gradient,
                    tension: 0.35,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#E50914'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 12 }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateReleaseTimelineChart() {
        if (!this.charts.releaseTimeline) return;
        const timeline = window.dataManager.getReleaseTimelineData();
        this.charts.releaseTimeline.data.labels = timeline.labels;
        this.charts.releaseTimeline.data.datasets[0].data = timeline.data;
        this.charts.releaseTimeline.update();
    }

    /* 3. Top Genres Bar Chart */
    renderTopGenresChart() {
        const ctx = document.getElementById('chart-top-genres').getContext('2d');
        const genreData = window.dataManager.getTopGenresData(7);

        this.charts.topGenres = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: genreData.labels,
                datasets: [{
                    label: 'Count',
                    data: genreData.data,
                    backgroundColor: 'rgba(255, 184, 0, 0.75)',
                    borderColor: '#FFB800',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    updateTopGenresChart() {
        if (!this.charts.topGenres) return;
        const genreData = window.dataManager.getTopGenresData(7);
        this.charts.topGenres.data.labels = genreData.labels;
        this.charts.topGenres.data.datasets[0].data = genreData.data;
        this.charts.topGenres.update();
    }

    /* 4. Rating Breakdown Bar Chart */
    renderRatingChart() {
        const ctx = document.getElementById('chart-ratings').getContext('2d');
        const ratingData = window.dataManager.getRatingData();

        this.charts.ratings = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ratingData.labels,
                datasets: [{
                    label: 'Titles',
                    data: ratingData.data,
                    backgroundColor: 'rgba(59, 130, 246, 0.7)',
                    borderColor: '#3B82F6',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true }
                }
            }
        });
    }

    updateRatingChart() {
        if (!this.charts.ratings) return;
        const ratingData = window.dataManager.getRatingData();
        this.charts.ratings.data.labels = ratingData.labels;
        this.charts.ratings.data.datasets[0].data = ratingData.data;
        this.charts.ratings.update();
    }

    /* 5. Geographic Breakdown Doughnut/Bar Chart */
    renderCountryChart() {
        const ctx = document.getElementById('chart-countries').getContext('2d');
        const countryData = window.dataManager.getCountryData(6);

        this.charts.countries = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: countryData.labels,
                datasets: [{
                    label: 'Titles Produced',
                    data: countryData.data,
                    backgroundColor: 'rgba(16, 185, 129, 0.75)',
                    borderColor: '#10B981',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true }
                }
            }
        });
    }

    updateCountryChart() {
        if (!this.charts.countries) return;
        const countryData = window.dataManager.getCountryData(6);
        this.charts.countries.data.labels = countryData.labels;
        this.charts.countries.data.datasets[0].data = countryData.data;
        this.charts.countries.update();
    }
}

// Global Instance
window.chartEngine = new NetflixChartEngine();
