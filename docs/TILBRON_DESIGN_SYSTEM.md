> Manba (dizayn qoidalari, komponentlar namunasi): https://claude.ai/artifact/1ukFa8m4SWhm6nhoYsf5vv
> Kod uchun asosiy manba — `src/app/styles/index.css`. Rang oʻzgarsa, avval shu faylda, keyin bu hujjatda yangilanadi.

# TilBron — Design System

TilBron — Oʻzbekistondagi oʻquvchilar uchun ustoz topish va dars band qilish platformasi. Bu tizim `tilbron-web` ning barcha ekranlari uchun yagona manba: ranglar, shrift, oraliqlar, komponentlar va ularning holatlari shu yerda. Hammasi shadcn/ui + Tailwind CSS ga toʻgʻridan-toʻgʻri koʻchiriladi (pastdagi “Kodga oʻtkazish” boʻlimi).

## 1. Brend xarakteri

**Ishonchli, iliq, zamonaviy, taʼlimga oid.** TilBron — yaxshi oʻqituvchining xonasi: tartibli, yorugʻ, shoshilmaydi.

| Biz | Biz emas |
| --- | --- |
| Ishonchli — chuqur zangori-yashil (teal) asosiy rang, aniq tipografiya, toza jadval | Bank ilovasidek sovuq — koʻk-kulrang, qattiq burchaklar, rasmiy til |
| Iliq — qogʻozsimon iliq oq fon, qumrang secondary, oʻrikrang urgʻu | Bolalar ilovasidek oʻyinqaroq — kamalak ranglar, maskotlar, emoji, katta yumaloqliklar |
| Zamonaviy — Onest shrifti, 10px burchaklar, yengil soyalar | Bezakli — gradientlar, chap chegarali kartalar, ortiqcha ikonkalar |
| Taʼlimga oid — kontent birinchi: ism, fan, narx, vaqt doim koʻrinadi | Reklamaviy — “Eng zoʻr!”, undovlar, shoshiltiruvchi matn |

### Ovoz

- **“Siz” bilan**, hurmat bilan, qisqa: “Oʻzingizga mos ustozni toping”.
- Tugma — feʼl: “Band qilish”, “Profilni koʻrish”, “Tasdiqlash”.
- Xato matni nima boʻlganini va nima qilishni aytadi: “Bu vaqt band. Boshqa vaqtni tanlang”.
- Undov belgisi, emoji va bosh harflar bilan yozilgan soʻz yoʻq.
- **Imlo:** `oʻ` va `gʻ` da faqat **ʻ (U+02BB)**. Oddiy apostrof `'` yoki `‘` ishlatilmaydi. Tutuq belgisi (masalan, “maʼlumot”) uchun **ʼ (U+02BC)**.
- Matnlar komponentga qotirilmaydi: barcha satrlar `uz.json` da, `t("…")` orqali (keyin rus tili qoʻshiladi).

## 2. Ranglar

Yagona yorugʻ tema. Har bir rang shadcn/ui CSS oʻzgaruvchisi; nomlari aynan shadcnʼdagidek.

| Token | Qiymat | Vazifasi |
| --- | --- | --- |
| `--background` | `#fbfaf7` | Sahifa foni (iliq oq) |
| `--foreground` | `#1b2430` | Asosiy matn |
| `--card` / `--card-foreground` | `#ffffff` / `#1b2430` | Karta, jadval, forma yuzasi |
| `--popover` / `--popover-foreground` | `#ffffff` / `#1b2430` | Dialog, Select menyusi, Toast |
| `--primary` / `--primary-foreground` | `#0e6b62` / `#ffffff` | Asosiy harakat, havola, faol tab |
| `--primary-hover` | `#0b5a52` | Primary hover |
| `--secondary` / `--secondary-foreground` | `#f0ece4` / `#2b3440` | Ikkinchi darajali tugma (qumrang) |
| `--secondary-hover` | `#e6e0d5` | Secondary hover |
| `--muted` / `--muted-foreground` | `#f2efe9` / `#5d6470` | Sokin fonlar, izoh matni, placeholder |
| `--accent` / `--accent-foreground` | `#fcefe2` / `#7a3a0e` | Iliq urgʻu: ghost/outline hover, menyu elementi |
| `--destructive` / `--destructive-foreground` | `#c0392b` / `#ffffff` | Bekor qilish, xato matni, xatoli maydon |
| `--destructive-hover` | `#a53024` | Destructive hover |
| `--border` | `#e4dfd5` | Bezak chiziqlari (karta, jadval) |
| `--input` | `#8e887d` | Input, Select, Textarea, outline tugma chegarasi |
| `--ring` | `#0e6b62` | Fokus halqasi |
| `--brand-apricot` | `#e8913a` | **Faqat bezak** (illyustratsiya, muqova). Matn yoki chegara uchun emas |

### Band qilish statuslari

| Status | Matn | Fon | Matn rangi | Kontrast |
| --- | --- | --- | --- | --- |
| `pending` | Kutilmoqda | `--status-pending` `#fdf1d6` (amber) | `--status-pending-foreground` `#8a4b00` | **6.07:1** |
| `confirmed` | Tasdiqlangan | `--status-confirmed` `#e3eefc` (koʻk) | `--status-confirmed-foreground` `#1d4ed8` | **5.71:1** |
| `completed` | Oʻtkazildi | `--status-completed` `#e2f4e6` (yashil) | `--status-completed-foreground` `#17663a` | **6.11:1** |
| `cancelled` | Bekor qilingan | `--status-cancelled` `#eeeeec` (kulrang) | `--status-cancelled-foreground` `#52555b` | **6.43:1** |

Status hech qachon faqat rang bilan berilmaydi: badgeʼda doim matn va nuqta bor.

### WCAG AA kontrast jadvali

Matn uchun talab 4.5:1, UI elementlar (chegara, fokus halqasi) uchun 3:1. Hammasi WCAG 2.1 formulasi bilan hisoblangan.

| Juftlik | Rang / fon | Nisbat | Talab | |
| --- | --- | --- | --- | --- |
| Asosiy matn / fon | `#1b2430` / `#fbfaf7` | 15.00:1 | 4.5 | ✓ |
| Matn / karta | `#1b2430` / `#ffffff` | 15.65:1 | 4.5 | ✓ |
| muted-foreground / fon | `#5d6470` / `#fbfaf7` | 5.71:1 | 4.5 | ✓ |
| muted-foreground / karta | `#5d6470` / `#ffffff` | 5.96:1 | 4.5 | ✓ |
| muted-foreground / muted | `#5d6470` / `#f2efe9` | 5.20:1 | 4.5 | ✓ |
| primary-foreground / primary | `#ffffff` / `#0e6b62` | 6.37:1 | 4.5 | ✓ |
| primary-foreground / primary-hover | `#ffffff` / `#0b5a52` | 8.08:1 | 4.5 | ✓ |
| primary (havola) / fon | `#0e6b62` / `#fbfaf7` | 6.10:1 | 4.5 | ✓ |
| primary (havola) / karta | `#0e6b62` / `#ffffff` | 6.37:1 | 4.5 | ✓ |
| secondary-foreground / secondary | `#2b3440` / `#f0ece4` | 10.69:1 | 4.5 | ✓ |
| secondary-foreground / secondary-hover | `#2b3440` / `#e6e0d5` | 9.59:1 | 4.5 | ✓ |
| accent-foreground / accent | `#7a3a0e` / `#fcefe2` | 7.62:1 | 4.5 | ✓ |
| foreground / accent | `#1b2430` / `#fcefe2` | 13.85:1 | 4.5 | ✓ |
| destructive-foreground / destructive | `#ffffff` / `#c0392b` | 5.44:1 | 4.5 | ✓ |
| destructive-foreground / destructive-hover | `#ffffff` / `#a53024` | 6.89:1 | 4.5 | ✓ |
| Xato matni / fon | `#c0392b` / `#fbfaf7` | 5.21:1 | 4.5 | ✓ |
| Xato matni / karta | `#c0392b` / `#ffffff` | 5.44:1 | 4.5 | ✓ |
| Input chegarasi / karta | `#8e887d` / `#ffffff` | 3.52:1 | 3.0 | ✓ |
| Input chegarasi / fon | `#8e887d` / `#fbfaf7` | 3.37:1 | 3.0 | ✓ |
| Fokus halqasi / fon | `#0e6b62` / `#fbfaf7` | 6.10:1 | 3.0 | ✓ |
| Kutilmoqda | `#8a4b00` / `#fdf1d6` | 6.07:1 | 4.5 | ✓ |
| Tasdiqlangan | `#1d4ed8` / `#e3eefc` | 5.71:1 | 4.5 | ✓ |
| Oʻtkazildi | `#17663a` / `#e2f4e6` | 6.11:1 | 4.5 | ✓ |
| Bekor qilingan | `#52555b` / `#eeeeec` | 6.43:1 | 4.5 | ✓ |

Eslatmalar: `--border` (`#e4dfd5`) faqat bezak chizigʻi — boshqaruv elementining chegarasi doim `--input`. `--brand-apricot` fonda 2.36:1, shuning uchun matn yoki maʼno beruvchi chegara boʻlmaydi; ustiga matn kerak boʻlsa `--foreground` (6.37:1). Disabled holat (`opacity-50`) WCAG talabidan ozod, lekin nega oʻchirilgani matnda aytiladi.

## 3. Tipografiya

**Shrift: Onest** (Google Fonts, SIL OFL). Tanlov sababi:

- ʻ (U+02BB) glifi bor va toʻgʻri koʻrinadi — `Oʻzingizga`, `soʻm`, `Gʻ` da harfga yopishib turadi. Tekshirilgan: Manrope, Plus Jakarta Sans, Figtree va Golos Textʼda U+02BB **yoʻq** (tizim shriftiga tushib qoladi); Nunito Sansʼda bor, lekin oraligʻi juda keng.
- Kirill alifbosi bor — rus tili qoʻshilganda shrift oʻzgarmaydi.
- Ochiq, iliq shakllar va aniq raqamlar (`tabular-nums` narx va vaqt uchun).

Bitta oila, 4 ta qalinlik: 400, 500, 600, 700.

| Uslub | Oʻlcham / qator | Qalinlik | Tailwind | Qayerda |
| --- | --- | --- | --- | --- |
| `display` | 36 / 44 | 700, −2% | `text-4xl font-bold tracking-tight` (≥768px) | Bosh sahifa sarlavhasi |
| `h1` | 30 / 36 | 700, −2% | `text-3xl font-bold tracking-tight` | Sahifa sarlavhasi |
| `h2` | 24 / 32 | 600, −1% | `text-2xl font-semibold` | Boʻlim sarlavhasi |
| `h3` | 20 / 28 | 600 | `text-xl font-semibold` | Karta, dialog sarlavhasi |
| `h4` | 18 / 26 | 600 | `text-lg font-semibold` | Kun nomi, kichik guruh |
| `body-lg` | 18 / 28 | 400 | `text-lg` | Kirish matni |
| `body` | 16 / 24 | 400 | `text-base` | Asosiy matn, Input |
| `body-sm` | 14 / 20 | 400 | `text-sm` | Jadval, izoh, xato matni |
| `label` | 14 / 20 | 500 | `text-sm font-medium` | Label, tugma |
| `caption` | 12 / 16 | 500 | `text-xs font-medium` | Badge, meta. Eng kichik oʻlcham |
| `price` | 20 / 28 | 700 | `text-xl font-bold tabular-nums` | Narx |

Bosh sahifa sarlavhasi: `text-3xl md:text-4xl`. Matn qatori 65 belgidan oshmasin (`max-w-prose`).

## 4. Oraliqlar va burchaklar

4px qadamli shkala — Tailwindʼning standart `spacing` qiymatlari bilan bir xil, qoʻshimcha sozlash kerak emas.

| Token | px | Tailwind | Qayerda |
| --- | --- | --- | --- |
| `space-1` | 4 | `1` | Ikonka–matn |
| `space-2` | 8 | `2` | Label–input, tugma ichida |
| `space-3` | 12 | `3` | Input padding, roʻyxat elementlari |
| `space-4` | 16 | `4` | Mobil sahifa chetlari |
| `space-5` | 20 | `5` | Forma maydonlari orasi, karta padding (mobil) |
| `space-6` | 24 | `6` | Karta padding (≥640px), dialog |
| `space-8` | 32 | `8` | Blok orasi |
| `space-12` | 48 | `12` | Boʻlimlar orasi (mobil) |
| `space-16` | 64 | `16` | Boʻlimlar orasi (desktop) |

**`--radius: 0.625rem` (10px).** Hosilalari: `rounded-sm` 6px (badge), `rounded-md` 8px (tugma, input, vaqt tugmasi), `rounded-lg` 10px (karta, toast), `rounded-xl` 14px (dialog), `rounded-full` (avatar).

Soyalar yengil va iliq-toʻq rangdan: `shadow-sm` karta, `shadow-md` hover va menyu, `shadow-lg` dialog va toast.

## 5. Ikonkalar

`lucide-react` (shadcn standarti), 16px tugma va maydonlarda, 20px toastʼda, 24px boʻsh holatda; `stroke-width` 2, rangi `currentColor`. Bezak ikonkasi `aria-hidden`; faqat ikonkali tugmada `aria-label` (“Yopish”).

Logotip hali yoʻq — hozircha “TilBron” soʻzi Onest 700 da, `--foreground` rangida yoziladi.

## 6. Holatlar — hamma komponent uchun bir qoida

| Holat | Qanday |
| --- | --- |
| Hover | Primary/destructive bir pogʻona toʻqroq; outline, ghost, menyu elementi, jadval qatori — `accent` |
| Focus | Faqat `focus-visible`: 2px `ring` halqa + 2px `background` oraligʻi (`ring-2 ring-ring ring-offset-2`) |
| Disabled | `opacity-50`, `pointer-events-none` / `cursor-not-allowed`, sababi matnda |
| Xato | `aria-invalid="true"` → `border-destructive`; ostida ikonka + matn, `aria-describedby` bilan |
| Yuklanish | Kontent shaklidagi Skeleton; tugmada spinner + “Kuting…” |
| Boʻsh | EmptyState: sarlavha, izoh, bitta harakat |

## 7. Kodga oʻtkazish (shadcn/ui + Tailwind v4)

```bash
npm i @fontsource-variable/onest
```

`src/app/styles/index.css`:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@fontsource-variable/onest";

:root {
  --radius: 0.625rem;

  --background: #fbfaf7;
  --foreground: #1b2430;
  --card: #ffffff;
  --card-foreground: #1b2430;
  --popover: #ffffff;
  --popover-foreground: #1b2430;
  --primary: #0e6b62;
  --primary-foreground: #ffffff;
  --primary-hover: #0b5a52;
  --secondary: #f0ece4;
  --secondary-foreground: #2b3440;
  --secondary-hover: #e6e0d5;
  --muted: #f2efe9;
  --muted-foreground: #5d6470;
  --accent: #fcefe2;
  --accent-foreground: #7a3a0e;
  --destructive: #c0392b;
  --destructive-foreground: #ffffff;
  --destructive-hover: #a53024;
  --border: #e4dfd5;
  --input: #8e887d;
  --ring: #0e6b62;

  --status-pending: #fdf1d6;
  --status-pending-foreground: #8a4b00;
  --status-confirmed: #e3eefc;
  --status-confirmed-foreground: #1d4ed8;
  --status-completed: #e2f4e6;
  --status-completed-foreground: #17663a;
  --status-cancelled: #eeeeec;
  --status-cancelled-foreground: #52555b;

  --brand-apricot: #e8913a;
}

@theme inline {
  --font-sans: "Onest Variable", ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif;

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-hover: var(--primary-hover);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary-hover: var(--secondary-hover);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-destructive-hover: var(--destructive-hover);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-status-pending: var(--status-pending);
  --color-status-pending-foreground: var(--status-pending-foreground);
  --color-status-confirmed: var(--status-confirmed);
  --color-status-confirmed-foreground: var(--status-confirmed-foreground);
  --color-status-completed: var(--status-completed);
  --color-status-completed-foreground: var(--status-completed-foreground);
  --color-status-cancelled: var(--status-cancelled);
  --color-status-cancelled-foreground: var(--status-cancelled-foreground);
  --color-brand-apricot: var(--brand-apricot);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

  --shadow-sm: 0 1px 2px rgb(27 36 48 / 0.06);
  --shadow-md: 0 4px 12px rgb(27 36 48 / 0.08), 0 1px 3px rgb(27 36 48 / 0.06);
  --shadow-lg: 0 16px 40px rgb(27 36 48 / 0.16), 0 2px 6px rgb(27 36 48 / 0.08);
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground font-sans antialiased; }
}
```

`components.json` da `"cssVariables": true`, `"baseColor": "neutral"`. Komponentlarni `npx shadcn@latest add button input select textarea card badge table dialog alert-dialog tabs sonner skeleton field label avatar` bilan qoʻshib, har birining READMEʼsidagi klasslarni qoʻllang.

Qorongʻi tema keyin qoʻshiladi: `.dark { … }` blokida shu nomlarning oʻzi qayta belgilanadi, komponentlar oʻzgarmaydi.

### Tailwind v3 boʻlsa

`:root` da HSL uchliklari, `tailwind.config.ts` da `colors.primary = { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))", hover: "hsl(var(--primary-hover))" }` va hokazo; `fontFamily.sans = ['"Onest Variable"', ...defaultTheme.fontFamily.sans]`.

```css
:root {
  --radius: 0.625rem;
  --background: 45 33.3% 97.6%;
  --foreground: 214.3 28% 14.7%;
  --card: 0 0% 100%;
  --card-foreground: 214.3 28% 14.7%;
  --popover: 0 0% 100%;
  --popover-foreground: 214.3 28% 14.7%;
  --primary: 174.2 76.9% 23.7%;
  --primary-foreground: 0 0% 100%;
  --primary-hover: 173.9 78.2% 19.8%;
  --secondary: 40 28.6% 91.8%;
  --secondary-foreground: 214.3 19.6% 21%;
  --secondary-hover: 38.8 25.4% 86.9%;
  --muted: 40 25.7% 93.1%;
  --muted-foreground: 217.9 9.3% 40.2%;
  --accent: 30 81.3% 93.7%;
  --accent-foreground: 24.4 79.4% 26.7%;
  --destructive: 5.6 63.4% 46.1%;
  --destructive-foreground: 0 0% 100%;
  --destructive-hover: 5.6 64.2% 39.4%;
  --border: 40 21.7% 86.5%;
  --input: 38.8 7% 52.4%;
  --ring: 174.2 76.9% 23.7%;
  --status-pending: 41.5 90.7% 91.6%;
  --status-pending-foreground: 32.6 100% 27.1%;
  --status-confirmed: 213.6 80.6% 93.9%;
  --status-confirmed-foreground: 224.3 76.3% 48%;
  --status-completed: 133.3 45% 92.2%;
  --status-completed-foreground: 146.6 63.2% 24.5%;
  --status-cancelled: 60 5.6% 92.9%;
  --status-cancelled-foreground: 220 5.2% 33.9%;
}
```

## 8. Formatlash

| Nima | Koʻrinish | Izoh |
| --- | --- | --- |
| Narx | `150 000 soʻm / soat` | API tiyinda beradi → 100 ga boʻling, minglar boʻlinmaydigan boʻshliq, U+00A0 bilan (“soʻm” oldidan ham); `tabular-nums` |
| Sana va vaqt | `Dushanba, 15-yanvar, 10:00` | UTC → Toshkent (UTC+5) |
| Telefon | `+998 90 123 45 67` | Kiritishda `+998` prefiks maydon ichida |
| Vaqt tugmalari | `10:00` | Kun sarlavhasi (`h4`) ostida guruhlangan, `rounded-md`, outline; tanlangani `primary` |

## 9. Qulaylik (accessibility)

- Mobil birinchi: 375px, chetlar 16px; asosiy CTA 44px balandlikda (`size="lg"`).
- Har bir forma maydonida koʻrinadigan label va maydon ostidagi xato matni.
- Hamma narsa klaviatura bilan boshqariladi; fokus halqasi hech qachon olib tashlanmaydi.
- Status — matn bilan; ikonka — bezak boʻlsa `aria-hidden`.
- Animatsiyalar `motion-safe:` bilan; `prefers-reduced-motion` da toʻxtaydi.
