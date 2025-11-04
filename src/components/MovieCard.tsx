import { Star, Heart } from "lucide-react";
import { Movie, getImageUrl } from "@/api/tmdb";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

interface MovieCardProps {
  movie: Movie;
}

export const MovieCard = ({ movie }: MovieCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    setIsFavorite(favorites.includes(movie.id));
  }, [movie.id]);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    
    if (isFavorite) {
      const updated = favorites.filter((id: number) => id !== movie.id);
      localStorage.setItem("favorites", JSON.stringify(updated));
      setIsFavorite(false);
    } else {
      favorites.push(movie.id);
      localStorage.setItem("favorites", JSON.stringify(favorites));
      setIsFavorite(true);
    }
  };

  return (
    <Link to={`/movie/${movie.id}`}>
      <div className="group relative overflow-hidden rounded-lg bg-card transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20">
        {/* Movie Poster */}
        <div className="aspect-[2/3] overflow-hidden">
          <img
            src={getImageUrl(movie.poster_path)}
            alt={movie.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* Favorite Button */}
        <button
          onClick={toggleFavorite}
          className="absolute right-2 top-2 rounded-full bg-background/80 p-2 backdrop-blur-sm transition-all hover:bg-background hover:scale-110"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isFavorite ? "fill-primary text-primary" : "text-foreground"
            }`}
          />
        </button>

        {/* Movie Info - Visible on Hover */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full p-4 transition-transform duration-300 group-hover:translate-y-0">
          <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-foreground">
            {movie.title}
          </h3>
          
          <div className="mb-2 flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full bg-accent/20 px-2 py-1">
              <Star className="h-4 w-4 fill-accent text-accent" />
              <span className="text-sm font-semibold text-accent">
                {movie.vote_average.toFixed(1)}
              </span>
            </div>
            
            {movie.release_date && (
              <span className="text-sm text-muted-foreground">
                {new Date(movie.release_date).getFullYear()}
              </span>
            )}
          </div>

          <p className="line-clamp-3 text-sm text-muted-foreground">
            {movie.overview}
          </p>
        </div>

        {/* Rating Badge - Always Visible */}
        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-background/80 px-2 py-1 backdrop-blur-sm">
          <Star className="h-3 w-3 fill-accent text-accent" />
          <span className="text-xs font-semibold text-accent">
            {movie.vote_average.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
};
