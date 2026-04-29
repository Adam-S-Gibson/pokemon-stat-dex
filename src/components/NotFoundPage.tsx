import { Link } from "react-router";

interface NotFoundPageProps {
  title?: string;
  message?: string;
}

export const NotFoundPage = ({
  title = "404 · Not Found",
  message = "That Pokémon is not in the Pokédex.",
}: NotFoundPageProps) => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8 text-center">
    <h1 className="font-pixel text-xl md:text-3xl">{title}</h1>
    <p className="text-lg text-(--color-gb-shadow)">{message}</p>
    <Link to="/" className="pixel-button">
      Back to Pokédex
    </Link>
  </div>
);
