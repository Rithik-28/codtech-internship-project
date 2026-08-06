"""
Netflix Content Exploratory Data Analysis & Recommendation Engine Backend
Provides automated data processing, statistical summaries, and TF-IDF content 
similarity calculation using pure Python standard library for maximum portability.
"""

import json
import os
import math
import re
from collections import Counter, defaultdict

def tokenize(text):
    if not text:
        return []
    words = re.findall(r'\b[a-zA-Z0-9]+\b', text.lower())
    # Basic English stopwords
    stopwords = {
        'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and',
        'any', 'are', 'aren', 'as', 'at', 'be', 'because', 'been', 'before', 'being',
        'below', 'between', 'both', 'but', 'by', 'can', 'could', 'did', 'do', 'does',
        'doing', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had',
        'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him',
        'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
        'just', 'me', 'more', 'most', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off',
        'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over',
        'own', 's', 'same', 'she', 'should', 'so', 'some', 'such', 't', 'than', 'that',
        'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these',
        'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up',
        'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while',
        'who', 'whom', 'why', 'will', 'with', 'you', 'your', 'yours'
    }
    return [w for w in words if w not in stopwords and len(w) > 2]

def compute_tfidf_similarity(docs):
    # Step 1: Tokenize documents
    doc_tokens = [tokenize(d) for d in docs]
    num_docs = len(docs)
    
    # Step 2: Calculate Document Frequencies
    df_counts = defaultdict(int)
    for tokens in doc_tokens:
        unique_tokens = set(tokens)
        for t in unique_tokens:
            df_counts[t] += 1
            
    # Filter vocabulary to words appearing >= 2 times
    vocab = {t: i for i, (t, count) in enumerate(df_counts.items()) if count >= 2}
    
    # Step 3: Compute TF-IDF vectors
    vectors = []
    for tokens in doc_tokens:
        counts = Counter(tokens)
        vec = {}
        norm_sq = 0.0
        for token, count in counts.items():
            if token in vocab:
                tf = count / len(tokens) if tokens else 0
                idf = math.log((1 + num_docs) / (1 + df_counts[token])) + 1
                tfidf = tf * idf
                vec[vocab[token]] = tfidf
                norm_sq += tfidf * tfidf
        norm = math.sqrt(norm_sq)
        vectors.append((vec, norm))
        
    return vectors

def cosine_sim(v1, norm1, v2, norm2):
    if norm1 == 0 or norm2 == 0:
        return 0.0
    dot_product = sum(val * v2.get(idx, 0.0) for idx, val in v1.items())
    return dot_product / (norm1 * norm2)

def run_eda(json_path="../data/netflix_titles.json"):
    print("=" * 65)
    print("      NETFLIX CONTENT EXPLORATORY DATA ANALYSIS (EDA)")
    print("=" * 65)
    
    if not os.path.exists(json_path):
        print(f"Error: {json_path} not found.")
        return

    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    total_titles = len(data)
    movies = [d for d in data if d.get('type') == 'Movie']
    tv_shows = [d for d in data if d.get('type') == 'TV Show']
    
    print(f"\n1. DATASET OVERVIEW:")
    print(f"   - Total Titles: {total_titles}")
    print(f"   - Movies: {len(movies)} ({len(movies)/total_titles*100:.1f}%)")
    print(f"   - TV Shows: {len(tv_shows)} ({len(tv_shows)/total_titles*100:.1f}%)")
    
    # Countries breakdown
    country_counts = Counter(d.get('country', 'Unknown') for d in data)
    print("\n2. TOP PRODUCING COUNTRIES:")
    for country, count in country_counts.most_common(8):
        print(f"   - {country}: {count} titles ({count/total_titles*100:.1f}%)")
        
    # Ratings breakdown
    rating_counts = Counter(d.get('rating', 'Unrated') for d in data)
    print("\n3. CONTENT RATING BREAKDOWN:")
    for rating, count in rating_counts.most_common(8):
        print(f"   - {rating}: {count} titles")
        
    # Release Years
    years = [d.get('release_year') for d in data if d.get('release_year')]
    min_year = min(years) if years else 1900
    max_year = max(years) if years else 2026
    
    # Movie durations
    runtimes = []
    for m in movies:
        dur = m.get('duration', '')
        match = re.search(r'(\d+)', dur)
        if match:
            runtimes.append(int(match.group(1)))
            
    avg_runtime = sum(runtimes) / len(runtimes) if runtimes else 0
    print(f"\n4. MOVIE RUNTIME METRICS:")
    print(f"   - Average Movie Runtime: {avg_runtime:.1f} minutes")
    print(f"   - Shortest Movie: {min(runtimes) if runtimes else 0} minutes")
    print(f"   - Longest Movie: {max(runtimes) if runtimes else 0} minutes")
    
    # Compute TF-IDF & Content Similarity
    print("\n5. TF-IDF CONTENT SIMILARITY MODEL:")
    combined_docs = []
    for d in data:
        doc = f"{d.get('listed_in','')} {d.get('director','')} {d.get('cast','')} {d.get('description','')}"
        combined_docs.append(doc)
        
    vectors = compute_tfidf_similarity(combined_docs)
    print(f"   - Computed TF-IDF vectors for {len(vectors)} content items successfully.")
    
    # Find recommendations for target title (e.g. Stranger Things or s1)
    target_idx = 0  # Stranger Things is s1 (index 0)
    target_title = data[target_idx]['title']
    target_vec, target_norm = vectors[target_idx]
    
    scores = []
    for i, (vec, norm) in enumerate(vectors):
        if i == target_idx:
            continue
        sim = cosine_sim(target_vec, target_norm, vec, norm)
        scores.append((i, sim))
        
    scores.sort(key=lambda x: x[1], reverse=True)
    
    print(f"\n   Top 5 Content Recommendations for '{target_title}':")
    for rank, (idx, score) in enumerate(scores[:5], 1):
        item = data[idx]
        print(f"   {rank}. [{item['type']}] {item['title']} (Similarity: {score:.3f}) - {item['listed_in']}")
        
    # Export summary json
    top_country = country_counts.most_common(1)[0][0] if country_counts else "United States"
    top_rating = rating_counts.most_common(1)[0][0] if rating_counts else "TV-MA"
    
    eda_summary = {
        "total_titles": total_titles,
        "movies_count": len(movies),
        "tv_shows_count": len(tv_shows),
        "top_country": top_country,
        "avg_movie_duration": round(avg_runtime, 1),
        "top_rating": top_rating,
        "year_min": min_year,
        "year_max": max_year
    }
    
    summary_path = "../data/eda_summary.json"
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(eda_summary, f, indent=2)
        
    print(f"\nEDA summary saved to {summary_path}")
    print("=" * 65)

if __name__ == "__main__":
    run_eda()
