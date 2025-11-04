import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { SearchBar } from "@/components/SearchBar";
import { MovieGrid } from "@/components/MovieGrid";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { GenreCarousel } from "@/components/GenreCarousel";
import { Movie, fetchTrendingMovies, fetchPopularMovies, searchMovies } from "@/api/tmdb";
import { useToast } from "@/hooks/use-toast";
import { Sparkles } from "lucide-react";

// Genre IDs from TMDb
const GENRES = [
  { id: 28, name: "🎬 Action" },
  { id: 35, name: "😂 Comedy" },
  { id: 53, name: "🔪 Thriller" },
  { id: 27, name: "👻 Horror" },
  { id: 10751, name: "💖 Feel Good" },
];

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const [trending, popular] = await Promise.all([
        fetchTrendingMovies(),
        fetchPopularMovies(),
      ]);
      setTrendingMovies(trending);
      setPopularMovies(popular);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load movies. Please check your API key.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results = await searchMovies(searchQuery);
      setSearchResults(results);
      
      if (results.length === 0) {
        toast({
          title: "No Results",
          description: "No movies found. Try a different search term.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to search movies. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/10 to-background py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/20 px-4 py-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              Discover Your Next Favorite Movie
            </div>
            
            <h1 className="mb-4 text-5xl font-bold leading-tight text-foreground md:text-6xl">
              Find Movies You'll
              <span className="text-primary"> Love</span>
            </h1>
            
            <p className="mb-8 text-lg text-muted-foreground">
              Search thousands of movies, get personalized recommendations, and build your watchlist
            </p>

            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSearch={handleSearch}
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="space-y-16">
          {/* Search Results */}
          {searchQuery && (
            <>
              {searching ? (
                <section>
                  <h2 className="mb-6 text-3xl font-bold text-foreground">
                    Search Results
                  </h2>
                  <LoadingSkeleton />
                </section>
              ) : (
                searchResults.length > 0 && (
                  <MovieGrid
                    movies={searchResults}
                    title={`Search Results for "${searchQuery}"`}
                  />
                )
              )}
            </>
          )}

          {/* Trending Movies */}
          {!searchQuery && (
            <>
              {loading ? (
                <section>
                  <h2 className="mb-6 text-3xl font-bold text-foreground">
                    Trending This Week
                  </h2>
                  <LoadingSkeleton />
                </section>
              ) : (
                <MovieGrid movies={trendingMovies} title="🔥 Trending This Week" />
              )}

              {/* Genre Carousels */}
              {!loading && (
                <div className="space-y-12">
                  {GENRES.map((genre) => (
                    <GenreCarousel
                      key={genre.id}
                      genreId={genre.id}
                      genreName={genre.name}
                    />
                  ))}
                </div>
              )}

              {/* Popular Movies */}
              {!loading && (
                <MovieGrid movies={popularMovies} title="⭐ Popular Movies" />
              )}
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Powered by{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              TMDb API
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
