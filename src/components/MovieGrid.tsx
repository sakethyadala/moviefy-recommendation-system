import { Movie } from "@/api/tmdb";
import { MovieCard } from "./MovieCard";

interface MovieGridProps {
  movies: Movie[];
  title?: string;
}

export const MovieGrid = ({ movies, title }: MovieGridProps) => {
  if (movies.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      {title && (
        <h2 className="text-3xl font-bold text-foreground">{title}</h2>
      )}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
};
