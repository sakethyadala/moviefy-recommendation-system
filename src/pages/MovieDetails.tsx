import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { MovieGrid } from "@/components/MovieGrid";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import {
  MovieDetails as MovieDetailsType,
  Movie,
  MovieVideo,
  fetchMovieDetails,
  fetchSimilarMovies,
  fetchRecommendedMovies,
  fetchMovieVideos,
  getImageUrl,
} from "@/api/tmdb";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Star, Clock, Calendar, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

const MovieDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<MovieDetailsType | null>(null);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [trailer, setTrailer] = useState<MovieVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (id) {
      loadMovieData(parseInt(id));
      checkFavorite(parseInt(id));
    }
  }, [id]);

  const checkFavorite = (movieId: number) => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    setIsFavorite(favorites.includes(movieId));
  };

  const toggleFavorite = () => {
    if (!movie) return;
    
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    
    if (isFavorite) {
      const updated = favorites.filter((id: number) => id !== movie.id);
      localStorage.setItem("favorites", JSON.stringify(updated));
      setIsFavorite(false);
      toast({ title: "Removed from favorites" });
    } else {
      favorites.push(movie.id);
      localStorage.setItem("favorites", JSON.stringify(favorites));
      setIsFavorite(true);
      toast({ title: "Added to favorites" });
    }
  };

  const loadMovieData = async (movieId: number) => {
    setLoading(true);
    try {
      const [details, similar, recommended, videos] = await Promise.all([
        fetchMovieDetails(movieId),
        fetchSimilarMovies(movieId),
        fetchRecommendedMovies(movieId),
        fetchMovieVideos(movieId),
      ]);

      setMovie(details);
      
      // Find official trailer
      const officialTrailer = videos.find(
        (video) => 
          video.type === "Trailer" && 
          video.site === "YouTube" && 
          video.name.toLowerCase().includes("official")
      ) || videos.find(
        (video) => video.type === "Trailer" && video.site === "YouTube"
      );
      setTrailer(officialTrailer || null);
      
      // Combine similar and recommended movies, remove duplicates
      const allRecommendations = [...similar, ...recommended];
      const uniqueRecommendations = allRecommendations.filter(
        (movie, index, self) => 
          index === self.findIndex((m) => m.id === movie.id)
      ).slice(0, 12);
      
      setRecommendations(uniqueRecommendations);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load movie details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse space-y-8">
            <div className="h-96 rounded-lg bg-muted" />
            <div className="h-8 w-3/4 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-foreground">Movie not found</h1>
          <Link to="/" className="mt-4 inline-block text-primary hover:underline">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section with Backdrop */}
      <section className="relative">
        {/* Backdrop Image */}
        <div className="relative h-[60vh] overflow-hidden">
          <img
            src={getImageUrl(movie.backdrop_path, "original")}
            alt={movie.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        {/* Movie Info Overlay */}
        <div className="container mx-auto px-4">
          <div className="relative -mt-40 flex flex-col gap-8 md:flex-row">
            {/* Poster */}
            <div className="flex-shrink-0">
              <img
                src={getImageUrl(movie.poster_path, "w500")}
                alt={movie.title}
                className="w-full max-w-sm rounded-lg shadow-2xl shadow-primary/20 md:w-80"
              />
            </div>

            {/* Details */}
            <div className="flex-1 space-y-6 pb-8">
              <div>
                <Link
                  to="/"
                  className="mb-4 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to home
                </Link>

                <h1 className="mb-2 text-4xl font-bold text-foreground md:text-5xl">
                  {movie.title}
                </h1>

                {movie.tagline && (
                  <p className="text-lg italic text-muted-foreground">
                    "{movie.tagline}"
                  </p>
                )}
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 rounded-full bg-accent/20 px-4 py-2">
                  <Star className="h-5 w-5 fill-accent text-accent" />
                  <span className="text-lg font-semibold text-accent">
                    {movie.vote_average.toFixed(1)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    ({movie.vote_count} votes)
                  </span>
                </div>

                {movie.runtime && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-5 w-5" />
                    <span>{movie.runtime} min</span>
                  </div>
                )}

                {movie.release_date && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-5 w-5" />
                    <span>{new Date(movie.release_date).getFullYear()}</span>
                  </div>
                )}
              </div>

              {/* Genres */}
              {movie.genres && movie.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="rounded-full bg-secondary px-4 py-1 text-sm text-secondary-foreground"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Overview */}
              <div>
                <h2 className="mb-2 text-xl font-semibold text-foreground">
                  Overview
                </h2>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {movie.overview}
                </p>
              </div>

              {/* Actions */}
              <Button
                onClick={toggleFavorite}
                size="lg"
                variant={isFavorite ? "default" : "outline"}
                className="gap-2"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isFavorite ? "fill-current" : ""
                  }`}
                />
                {isFavorite ? "In Favorites" : "Add to Favorites"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Trailer Section */}
      {trailer && (
        <section className="container mx-auto px-4 py-8">
          <h2 className="mb-6 text-3xl font-bold text-foreground">
            Official Trailer
          </h2>
          <div className="relative aspect-video w-full overflow-hidden rounded-lg shadow-2xl shadow-primary/20">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${trailer.key}`}
              title={trailer.name}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0"
            />
          </div>
        </section>
      )}

      {/* Recommendations */}
      <section className="container mx-auto px-4 py-16">
        {recommendations.length > 0 ? (
          <MovieGrid
            movies={recommendations}
            title="You Might Also Like"
          />
        ) : (
          <LoadingSkeleton />
        )}
      </section>
    </div>
  );
};

export default MovieDetails;
