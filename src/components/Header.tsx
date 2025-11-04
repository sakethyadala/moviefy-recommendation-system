import { Film, Heart } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export const Header = () => {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <Film className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold text-foreground">
            Movie<span className="text-primary">Finder</span>
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              location.pathname === "/" ? "text-primary" : "text-foreground"
            }`}
          >
            Home
          </Link>
          <Link
            to="/favorites"
            className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
              location.pathname === "/favorites" ? "text-primary" : "text-foreground"
            }`}
          >
            <Heart className="h-4 w-4" />
            Favorites
          </Link>
        </nav>
      </div>
    </header>
  );
};
