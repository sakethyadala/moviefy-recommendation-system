import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { MovieGrid } from "@/components/MovieGrid";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Movie, fetchMovieDetails } from "@/api/tmdb";
import { Heart } from "lucide-react";

const Favorites = () => {
  const [favoriteMovies, setFavoriteMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    const favoriteIds = JSON.parse(localStorage.getItem("favorites") || "[]");
    
    if (favoriteIds.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const movies = await Promise.all(
        favoriteIds.map((id: number) => fetchMovieDetails(id))
      );
      setFavoriteMovies(movies.filter((m): m is Movie => m !== null));
    } catch (error) {
      console.error("Error loading favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/20 px-4 py-2 text-sm font-medium text-primary">
            <Heart className="h-4 w-4 fill-current" />
            Your Collection
          </div>
          <h1 className="text-4xl font-bold text-foreground md:text-5xl">
            Favorite Movies
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Your personal collection of must-watch films
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : favoriteMovies.length > 0 ? (
          <MovieGrid movies={favoriteMovies} />
        ) : (
          <div className="py-20 text-center">
            <Heart className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
            <h2 className="mb-2 text-2xl font-semibold text-foreground">
              No favorites yet
            </h2>
            <p className="text-muted-foreground">
              Start adding movies to your favorites to see them here
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Favorites;
