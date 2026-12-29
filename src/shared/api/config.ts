const apiUrl = import.meta.env.VITE_API_URL;

if (!apiUrl) {
  throw new Error(
    "VITE_API_URL topilmadi: .env.example faylidan nusxa olib, .env.local yarating",
  );
}

export const API_URL = apiUrl;
