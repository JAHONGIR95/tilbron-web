# TilBron — Design System (qisqa maʼlumotnoma)

Toʻliq tizim (tokenlar, komponentlar, holatlar, kod): https://claude.ai/artifact/1ukFa8m4SWhm6nhoYsf5vv

Barcha ekranlar shu tizimga tayanadi.

## Shrift

- **Onest** (`@fontsource-variable/onest`) — ʻ (U+02BB), ʼ (U+02BC) va kirill harflarini qoʻllab-quvvatlaydi.
- Manrope, Plus Jakarta Sans, Figtree va Golos Text'da U+02BB yoʻq — ular ishlatilmasin.

## Ranglar (light tema, shadcn/ui oʻzgaruvchilari)

| Token | Qiymat |
| --- | --- |
| `--background` | `#fbfaf7` |
| `--foreground` | `#1b2430` |
| `--primary` | `#0e6b62` (teal), ustidagi matn oq |
| `--primary-hover` | `#0b5a52` |
| `--secondary` / `--secondary-foreground` | `#f0ece4` / `#2b3440` |
| `--secondary-hover` | `#e6e0d5` |
| `--destructive-hover` | `#a53024` |
| `--brand-apricot` | `#e8913a` — faqat bezak (illyustratsiya), matn uchun emas |
| `--muted` / `--muted-foreground` | `#f2efe9` / `#5d6470` |
| `--accent` / `--accent-foreground` | `#fcefe2` / `#7a3a0e` |
| `--destructive` | `#c0392b` |
| `--border` | `#e4dfd5` |
| `--input` | `#8e887d` |
| `--ring` | `#0e6b62` |

## Band qilish statuslari (fon / matn)

| Status | Matn | Fon | Matn rangi |
| --- | --- | --- | --- |
| `pending` | Kutilmoqda | `#fdf1d6` | `#8a4b00` |
| `confirmed` | Tasdiqlangan | `#e3eefc` | `#1d4ed8` |
| `completed` | Oʻtkazildi | `#e2f4e6` | `#17663a` |
| `cancelled` | Bekor qilingan | `#eeeeec` | `#52555b` |

Barcha matn juftliklari WCAG AA talabidan oʻtadi (≥5.2:1).

## Shakl va holatlar

- `--radius: 0.625rem` (10px). Oraliqlar: Tailwind'ning 4px shkalasi.
- Fokus: `ring-2 ring-ring ring-offset-2`.
- Disabled: `opacity-50`.
- Xato: `aria-invalid` → `border-destructive` va maydon ostida xato matni.

## Imlo

- oʻ / gʻ harflarida — ʻ (U+02BB).
- Tutuq belgisi (masalan, "maʼlumot") — ʼ (U+02BC).
