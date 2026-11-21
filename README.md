# Portfolio-website-ashish

Ashish Gajjar Portfolio — React 18 + Vite + TypeScript Version

This is the complete React conversion of the Ashish Gajjar portfolio website, maintaining **100% exact UI/UX fidelity**, interactive physics, 3D perspective animations, and typography from the original Astro build.

Built with **React 18**, **Vite**, **TypeScript**, and **React Router DOM**.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 3. Build for Production
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

---

## ✨ Features & Parity Highlights

1. **Home Page (`/`)**
   - 3D perspective grid background (ceiling and floor grids).
   - Horizontal infinite card scroller with dynamic 3D perspective transformations (`rotateY` & `scale`) reacting to scroll position.
   - Exact typography, outlines, and layouts.

2. **Work Page (`/work`)**
   - Cross layout with orthogonal 2D scrolling:
     - **Vertical Column**: Print Media categories (Branding, Packaging, Invitation Cards, Advertisement Banners).
     - **Horizontal Row**: Digital Media categories (Branding, Iconography, UI Design, Illustrations, Thumbnails, Graphics, Videos).
   - Dynamic gesture routing (horizontal swipes route to row, vertical swipes/wheel route to column).
   - Accumulated gesture step-snapping with cooldown.
   - 3D card transforms (`rotateX`, `rotateY`, `scale`, dynamic `z-index`, opacity fading for inactive axis).
   - Automatic card title font fitting to prevent text clipping.

3. **Posts Page (`/posts`)**
   - Staggered 3-column infinite masonry grid.
   - Dual-directional synchronized scrolling (middle column scrolls inverted).
   - Interactive category drum sidebar with floating pill indicator (`sidebar-highlight`).
   - Smooth category filtering ("All", "Graphic", "Typography", "Photography", "Sketching", "Branding", "Packaging", "Edits").
   - Polaroid card styling, aspect ratios, image hover scale, and fallback placeholders.

4. **Post Detail Pages (`/posts/:slug` and `/posts-details`)**
   - 2-column detail layout: Visual image/placeholder on the left, title, Markdown body content, and signature on the right.
   - Full Markdown rendering with GitHub Flavored Markdown support.

5. **Specific Work Page (`/specificwork`)**
   - Hero project showcase container.
   - GPU-accelerated smooth LERP infinite scroll for sub-project columns using `translateY`.
   - Wheel event interception and image load height calculation.

6. **Specific Work Detail Pages (`/specificwork/:slug`)**
   - Dedicated detail view with Markdown content and project visuals.

7. **Collections Page (`/collections`)**
   - Minimalist curated archive placeholder page matching original design.

8. **Navigation & Responsiveness**
   - Universal `HeaderNav` with bullet link, desktop menu, and animated hamburger menu for mobile.
   - Mobile dropdown with backdrop blur and outside-click auto-close.
   - Full Sora font family loaded locally from `public/typeface/fonts/`.

---

## 📁 Project Structure

```text
ashish-gajjar-react/
├── public/
│   ├── Image/                # Image assets
│   ├── Images/               # Main image library
│   ├── typeface/fonts/       # Sora font family (woff2, ttf, eot)
│   ├── landing-page.png      # Global background texture
│   ├── favicon.ico
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── HeaderNav.tsx     # Navigation bar & mobile menu
│   │   ├── HomeCard.tsx      # Home 3D card component
│   │   └── PerspectiveBg.tsx # 3D perspective ceiling/floor grids
│   ├── data/
│   │   ├── homeCardsData.ts  # Home cards data
│   │   ├── postsData.ts      # Posts collection with frontmatter & markdown
│   │   ├── specificWorkData.ts # Specific work projects with frontmatter & markdown
│   │   └── workFoldersData.ts# Print & digital media categories
│   ├── pages/
│   │   ├── HomePage.tsx      # Infinite horizontal scroller
│   │   ├── WorkPage.tsx      # 2D cross layout & gesture navigation
│   │   ├── PostsPage.tsx     # 3-column masonry with drum category filter
│   │   ├── PostDetailPage.tsx# Post detail page
│   │   ├── SpecificWorkPage.tsx # Hero + GPU-lerp sub-projects
│   │   ├── SpecificWorkDetailPage.tsx # Project detail page
│   │   └── CollectionsPage.tsx # Collections archive
│   ├── styles/
│   │   ├── global.css        # Sora fonts, body background & nav styles
│   │   ├── home-card.css     # Home perspective & scroller styling
│   │   ├── work-page.css     # Work cross-stage & card styling
│   │   ├── posts.css         # Posts masonry, polaroids & sidebar drum
│   │   ├── posts-details.css # Detail card & typography styling
│   │   └── specificwork.css  # Specific work showcase & sub-project styling
│   ├── App.tsx               # Route configuration & ScrollToTop
│   └── main.tsx              # Application entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
