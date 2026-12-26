import { useCallback, useEffect, useState } from "react";

const FAVOURITES = "vitaliq:gallery:favourites";
const RECENT = "vitaliq:gallery:recent";

function read(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full; the gallery still works without it.
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => setFavorites(read(FAVOURITES)), []);

  const toggleFavorite = useCallback((id) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      write(FAVOURITES, next);
      return next;
    });
  }, []);

  return { favorites, toggleFavorite };
}

export function useRecentlyViewed() {
  const [recent, setRecent] = useState([]);

  useEffect(() => setRecent(read(RECENT)), []);

  const remember = useCallback((id) => {
    setRecent((current) => {
      const next = [id, ...current.filter((item) => item !== id)].slice(0, 8);
      write(RECENT, next);
      return next;
    });
  }, []);

  return { recent, remember };
}