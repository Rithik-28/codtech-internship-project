# Netflix Content Visualization & ML Data Science Project

An end-to-end Data Science & Interactive Visualization project analyzing Netflix's catalog of Movies and TV Shows. Featuring an exploratory data analysis (EDA) pipeline, TF-IDF cosine similarity recommendation engine, and a modern glassmorphic web dashboard.

![Project Preview Banner](https://img.shields.io/badge/Netflix-Content%20Visualization-E50914?style=for-the-badge&logo=netflix)
![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## 🌟 Key Features

1. **Interactive Glassmorphic Dashboard**:
   - Built with Netflix branding, smooth glassmorphism, responsive grid layout, and dark mode aesthetic.
   - **Real-time Metrics**: KPI summary metrics displaying total titles, Movie vs. TV show ratio, top producing country, average movie duration, and top content rating.

2. **Interactive Visualization Suite (Chart.js)**:
   - **Type Split**: Donut breakdown showing percentage of Movies vs TV Shows.
   - **Release Timeline**: Interactive line trend tracking content releases over time.
   - **Top Genres Breakdown**: Category frequency horizontal bar chart.
   - **Rating Distribution**: Age classification breakdown (TV-MA, TV-14, R, PG-13, etc.).
   - **Geographic Distribution**: Top content-producing countries.

3. **Machine Learning Content Similarity Engine**:
   - Implements **TF-IDF (Term Frequency - Inverse Document Frequency)** vectorization and **Cosine Similarity**.
   - Computes text similarity across combined features: `genres + director + cast + plot summary`.
   - Allows users to select any content item to dynamically generate the top matching recommendations with percentage similarity scores.

4. **Multi-Filter Content Explorer**:
   - Instant search across titles, directors, cast, and plot keywords.
   - Multi-parameter filtering by Type, Genre, Rating, Country, and Release Year Range.
   - Dual view modes (Grid Poster Cards & Compact Table View).
   - Dynamic Content Detail Drawer Modal with full metadata and similarity recommendations.

5. **Standalone Python Data Science Pipeline**:
   - `python/eda_netflix.py`: Performs pure Python exploratory analysis and exports data summaries.
   - `python/generate_data.py`: Preprocesses and generates structured JSON datasets.

---

## 📁 Project Structure

```
netflix-content-visualization/
├── index.html              # Main interactive dashboard HTML5 interface
├── css/
│   └── styles.css          # Glassmorphism dark mode theme stylesheet
├── js/
│   ├── data.js             # Data manager & client-side TF-IDF similarity model
│   ├── charts.js           # Chart.js visualization renderer engine
│   └── app.js              # Application coordinator & event bindings
├── python/
│   ├── eda_netflix.py      # Python EDA & recommendation script
│   └── generate_data.py    # Dataset generator script
├── data/
│   ├── netflix_titles.json # Main Netflix content dataset (650 records)
│   └── eda_summary.json   # Exported EDA statistical summary
└── README.md               # Documentation & project guide
```

---

## 📊 Exploratory Data Analysis Insights

From running `python/eda_netflix.py`:
- **Content Type Ratio**: ~72% Movies vs ~28% TV Shows.
- **Top Origin**: United States accounts for ~40.6% of content, followed by India (16.2%), UK (9.8%), and South Korea (7.5%).
- **Primary Rating**: `TV-MA` is the most common content rating (37.4%), followed by `TV-14` (25.2%).
- **Average Film Runtime**: Feature films average **127.2 minutes**.

---

## 🚀 How to Run the Project

### Option A: Open Interactive Web Dashboard
You can run a local HTTP web server to view the interactive dashboard in any browser:

```bash
# Navigate to the project directory
cd netflix-content-visualization

# Start a simple Python web server
python -m http.server 8000
```
Then open your browser at **`http://localhost:8000`**.

### Option B: Run Python EDA Pipeline
To run the automated data science analysis script directly in Python:

```bash
cd netflix-content-visualization/python
python eda_netflix.py
```

---

## 🛠️ Built With
- **HTML5 & Vanilla CSS3** (CSS Custom Properties, Flexbox, CSS Grid, Backdrop Blur)
- **JavaScript (ES6+)** (Fetch API, Vector Matrix Operations)
- **Chart.js v4.4.0** (Canvas-based data visualizations)
- **Python Standard Library** (re, math, json, collections)
