import json
import random
import os

os.makedirs("../data", exist_ok=True)

DIRECTORS = [
    "Christopher Nolan", "Martin Scorsese", "Quentin Tarantino", "Greta Gerwig",
    "Steven Spielberg", "Denis Villeneuve", "Bong Joon-ho", "Guillermo del Toro",
    "David Fincher", "Alfonso Cuarón", "Ava DuVernay", "Spike Lee",
    "Damien Chazelle", "Taika Waititi", "Ridley Scott", "Jordan Peele",
    "Noah Baumbach", "Mike Flanagan", "The Russo Brothers", "Emerald Fennell"
]

CAST_MEMBERS = [
    "Leonardo DiCaprio", "Cillian Murphy", "Florence Pugh", "Timothée Chalamet",
    "Margot Robbie", "Ryan Gosling", "Pedro Pascal", "Zendaya",
    "Viola Davis", "Denzel Washington", "Emma Stone", "Daniel Kaluuya",
    "Millie Bobby Brown", "Pedro Pascal", "Anya Taylor-Joy", "Jenna Ortega",
    "Henry Cavill", "Adam Driver", "Mahershala Ali", "Lupita Nyong'o",
    "Oscar Isaac", "Tilda Swinton", "Song Kang-ho", "Dev Patel"
]

COUNTRIES = [
    "United States", "India", "United Kingdom", "South Korea", "Japan",
    "Spain", "France", "Canada", "Germany", "Mexico", "Australia", "Brazil"
]

GENRES = [
    "Dramas", "Comedies", "Action & Adventure", "Documentaries", "International Movies",
    "TV Dramas", "TV Comedies", "Thrillers", "Romantic Movies", "Sci-Fi & Fantasy",
    "Horror Movies", "Crime TV Shows", "Anime Series", "Children & Family Movies",
    "Docuseries", "International TV Shows", "Stand-Up Comedy"
]

RATINGS = ["TV-MA", "TV-14", "TV-PG", "R", "PG-13", "PG", "TV-Y7", "G"]

MOVIE_TITLE_PREFIXES = [
    "The Dark", "Silent", "Midnight", "Beyond the", "Echoes of", "The Last",
    "Shadows in", "Lost", "Quantum", "Eternal", "Code", "Hidden", "Secret",
    "Velocity", "Neon", "Infinite", "Cyber", "Starlight", "Chronicles of"
]

MOVIE_TITLE_SUFFIXES = [
    "Horizon", "Kingdom", "Paradox", "Legacy", "Protocol", "Voyage", "Symphony",
    "Labyrinth", "Requiem", "Odyssey", "Frontier", "Mirage", "Ascension",
    "Sanctuary", "Illusion", "Vanguard", "Chronicle", "Whisper", "Matrix"
]

TV_TITLE_PREFIXES = [
    "Stranger", "House of", "The Queen's", "Mind", "Dark", "Ozark", "Crown of",
    "Money", "Squid", "Black", "Narcos", "Peaky", "Bridgerton", "Severance",
    "Silicon", "Cyberpunk", "Archive", "Outer", "The Umbrella"
]

TV_TITLE_SUFFIXES = [
    "Things", "Cards", "Gambit", "Hunter", "Desire", "Game", "Mirror",
    "Heist", "Blinders", "Valley", "Academy", "Protocol", "District",
    "Chronicles", "Empire", "Dynasty", "Files", "Edge", "Network"
]

DESCRIPTIONS_TEMPLATES = [
    "When a mysterious anomaly threatens the core of human society, a team of reluctant experts must decipher ancient clues before time runs out.",
    "A gripping narrative following an ambitious outsider who unravels a web of corporate corruption and deep-seated family secrets.",
    "Set in a dystopian cityscape, a solitary operative navigates high-stakes intrigue, unexpected alliances, and deadly high-tech conspiracies.",
    "An intimate look into the lives of extraordinary individuals fighting against overwhelming odds to reshape their destinies.",
    "A cerebral psychological thriller exploring memory, artificial intelligence, and the fine line between perception and reality.",
    "A laugh-out-loud comedy about misfits coming together to run an eccentric startup in a rapidly changing world.",
    "In a world powered by arcane energy, two estranged siblings find themselves on opposing sides of a catastrophic global war.",
    "An inspiring documentary chronicling groundbreaking scientific discoveries and the visionaries behind them.",
    "A haunting horror saga following a family that discovers dangerous supernatural secrets buried beneath their ancestral home.",
    "High-octane action unfolds across multiple continents as an elite task force tries to stop a rogue criminal syndicate."
]

def generate_dataset(num_records=600):
    dataset = []
    
    # Real iconic Netflix seeds for realism
    iconic_seed = [
        {
            "show_id": "s1", "type": "TV Show", "title": "Stranger Things",
            "director": "The Duffer Brothers", "cast": "Millie Bobby Brown, Winona Ryder, David Harbour, Finn Wolfhard",
            "country": "United States", "date_added": "July 15, 2016", "release_year": 2016,
            "rating": "TV-14", "duration": "4 Seasons", "listed_in": "TV Sci-Fi & Fantasy, TV Dramas, TV Horror",
            "description": "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
            "imdb_score": 8.7, "votes": 1280000
        },
        {
            "show_id": "s2", "type": "TV Show", "title": "Squid Game",
            "director": "Hwang Dong-hyuk", "cast": "Lee Jung-jae, Park Hae-soo, Wi Ha-jun, Jung Ho-yeon",
            "country": "South Korea", "date_added": "September 17, 2021", "release_year": 2021,
            "rating": "TV-MA", "duration": "1 Season", "listed_in": "International TV Shows, TV Dramas, TV Thrillers",
            "description": "Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits with deadly high stakes.",
            "imdb_score": 8.0, "votes": 530000
        },
        {
            "show_id": "s3", "type": "Movie", "title": "The Irishman",
            "director": "Martin Scorsese", "cast": "Robert De Niro, Al Pacino, Joe Pesci, Harvey Keitel",
            "country": "United States", "date_added": "November 27, 2019", "release_year": 2019,
            "rating": "R", "duration": "209 min", "listed_in": "Dramas, Crime Movies",
            "description": "Hitman Frank Sheeran looks back at the secrets he kept as a loyal member of the Bufalino crime family in this acclaimed film by Martin Scorsese.",
            "imdb_score": 7.8, "votes": 410000
        },
        {
            "show_id": "s4", "type": "TV Show", "title": "The Crown",
            "director": "Peter Morgan", "cast": "Claire Foy, Olivia Colman, Imelda Staunton, Matt Smith",
            "country": "United Kingdom", "date_added": "November 4, 2016", "release_year": 2016,
            "rating": "TV-MA", "duration": "6 Seasons", "listed_in": "British TV Shows, TV Dramas",
            "description": "This drama follows the political rivalries and romance of Queen Elizabeth II's reign and the events that shaped the second half of the 20th century.",
            "imdb_score": 8.6, "votes": 250000
        },
        {
            "show_id": "s5", "type": "Movie", "title": "Roma",
            "director": "Alfonso Cuarón", "cast": "Yalitza Aparicio, Marina de Tavira, Diego Cortina Autrey",
            "country": "Mexico", "date_added": "December 14, 2018", "release_year": 2018,
            "rating": "R", "duration": "135 min", "listed_in": "Dramas, International Movies",
            "description": "Director Alfonso Cuarón delivers a vivid, emotional portrait of a domestic worker's journey set against domestic and political turmoil in 1970s Mexico.",
            "imdb_score": 7.7, "votes": 175000
        },
        {
            "show_id": "s6", "type": "TV Show", "title": "Money Heist (La Casa de Papel)",
            "director": "Álex Pina", "cast": "Álvaro Morte, Úrsula Corberó, Itziar Ituño, Pedro Alonso",
            "country": "Spain", "date_added": "December 20, 2017", "release_year": 2017,
            "rating": "TV-MA", "duration": "5 Seasons", "listed_in": "Crime TV Shows, International TV Shows, TV Thrillers",
            "description": "Eight thieves take hostages and lock themselves in the Royal Mint of Spain as a criminal mastermind manipulates the police to carry out his plan.",
            "imdb_score": 8.2, "votes": 510000
        },
        {
            "show_id": "s7", "type": "Movie", "title": "Glass Onion: A Knives Out Mystery",
            "director": "Rian Johnson", "cast": "Daniel Craig, Edward Norton, Janelle Monáe, Kathryn Hahn",
            "country": "United States", "date_added": "December 23, 2022", "release_year": 2022,
            "rating": "PG-13", "duration": "139 min", "listed_in": "Comedies, Dramas, Mystery",
            "description": "Famed tech billionaire Miles Bron invites his friends for a getaway on his private Greek island. When someone turns up dead, Detective Benoit Blanc is on the case.",
            "imdb_score": 7.1, "votes": 430000
        },
        {
            "show_id": "s8", "type": "TV Show", "title": "Wednesday",
            "director": "Tim Burton", "cast": "Jenna Ortega, Gwendoline Christie, Riki Lindhome, Christina Ricci",
            "country": "United States", "date_added": "November 23, 2022", "release_year": 2022,
            "rating": "TV-14", "duration": "1 Season", "listed_in": "TV Comedies, TV Sci-Fi & Fantasy, TV Mysteries",
            "description": "Smart, sarcastic and a little dead inside, Wednesday Addams investigates a murder spree while making new friends — and foes — at Nevermore Academy.",
            "imdb_score": 8.1, "votes": 360000
        },
        {
            "show_id": "s9", "type": "Movie", "title": "Extraction",
            "director": "Sam Hargrave", "cast": "Chris Hemsworth, Rudhraksh Jaiswal, Randeep Hooda, Golshifteh Farahani",
            "country": "United States", "date_added": "April 24, 2020", "release_year": 2020,
            "rating": "R", "duration": "116 min", "listed_in": "Action & Adventure, Thrillers",
            "description": "A hardened mercenary's mission becomes a soul-searching race to survive when he's sent into Bangladesh to rescue a drug lord's kidnapped son.",
            "imdb_score": 6.8, "votes": 220000
        },
        {
            "show_id": "s10", "type": "TV Show", "title": "Dark",
            "director": "Baran bo Odar", "cast": "Louis Hofmann, Oliver Masucci, Jördis Triebel, Maja Schöne",
            "country": "Germany", "date_added": "December 1, 2017", "release_year": 2017,
            "rating": "TV-MA", "duration": "3 Seasons", "listed_in": "International TV Shows, TV Dramas, TV Mysteries",
            "description": "A missing child sets four families on a frantic hunt for answers as they unearth a mind-bending mystery that spans three generations.",
            "imdb_score": 8.7, "votes": 420000
        }
    ]
    
    dataset.extend(iconic_seed)
    
    random.seed(42)
    
    months = ["January", "February", "March", "April", "May", "June", 
              "July", "August", "September", "October", "November", "December"]
    
    for i in range(11, num_records + 1):
        content_type = random.choices(["Movie", "TV Show"], weights=[0.68, 0.32])[0]
        
        if content_type == "Movie":
            title = f"{random.choice(MOVIE_TITLE_PREFIXES)} {random.choice(MOVIE_TITLE_SUFFIXES)}"
            duration_num = random.randint(75, 180)
            duration = f"{duration_num} min"
        else:
            title = f"{random.choice(TV_TITLE_PREFIXES)} {random.choice(TV_TITLE_SUFFIXES)}"
            seasons = random.choices([1, 2, 3, 4, 5, 6, 7], weights=[0.55, 0.22, 0.12, 0.05, 0.03, 0.02, 0.01])[0]
            duration = f"{seasons} Season" if seasons == 1 else f"{seasons} Seasons"
            
        release_year = random.choices(
            list(range(1980, 2026)),
            weights=[1]*20 + [3]*10 + [8]*10 + [15]*6
        )[0]
        
        add_year = min(2025, release_year + random.randint(0, 8))
        add_month = random.choice(months)
        add_day = random.randint(1, 28)
        date_added = f"{add_month} {add_day}, {add_year}"
        
        director = random.choice(DIRECTORS) if random.random() > 0.15 else "Unknown Director"
        cast_sample = random.sample(CAST_MEMBERS, random.randint(2, 5))
        cast = ", ".join(cast_sample)
        
        country = random.choices(COUNTRIES, weights=[40, 15, 12, 8, 7, 5, 4, 3, 2, 2, 1, 1])[0]
        rating = random.choices(RATINGS, weights=[35, 25, 15, 10, 8, 4, 2, 1])[0]
        
        # Select 1 to 3 genres
        selected_genres = random.sample(GENRES, random.randint(1, 3))
        listed_in = ", ".join(selected_genres)
        
        description = random.choice(DESCRIPTIONS_TEMPLATES)
        
        imdb_score = round(random.uniform(5.2, 9.1), 1)
        votes = random.randint(5000, 450000)
        
        dataset.append({
            "show_id": f"s{i}",
            "type": content_type,
            "title": title,
            "director": director,
            "cast": cast,
            "country": country,
            "date_added": date_added,
            "release_year": release_year,
            "rating": rating,
            "duration": duration,
            "listed_in": listed_in,
            "description": description,
            "imdb_score": imdb_score,
            "votes": votes
        })
        
    with open("../data/netflix_titles.json", "w", encoding="utf-8") as f:
        json.dump(dataset, f, indent=2)
        
    print(f"Successfully generated dataset with {len(dataset)} items in ../data/netflix_titles.json")

if __name__ == "__main__":
    generate_dataset(650)
