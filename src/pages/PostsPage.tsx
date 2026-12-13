import React, { useEffect, useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { HeaderNav } from "../components/HeaderNav";
import { useData } from "../context/DataContext";
import { PostItem } from "../data/postsData";
import "../styles/posts.css";

export const PostsPage: React.FC = () => {
  const { posts } = useData();
  const containerRef = useRef<HTMLDivElement>(null);
  const col1Ref = useRef<HTMLDivElement>(null);
  const col2Ref = useRef<HTMLDivElement>(null);
  const col3Ref = useRef<HTMLDivElement>(null);
  const sidebarViewportRef = useRef<HTMLDivElement>(null);
  const sidebarHighlightRef = useRef<HTMLDivElement>(null);

  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 768px)").matches);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const customCats = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    const defaults = ["All", "Graphic", "Typography", "Photography", "Sketching", "Branding", "Packaging", "Edits"];
    return Array.from(new Set([...defaults, ...customCats]));
  }, [posts]);

  useEffect(() => {
    document.title = "Posts — Ashish Gajjar";
    document.body.classList.add("posts-page-active");
    const media = window.matchMedia("(max-width: 768px)");
    const onChange = () => setMobile(media.matches);
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      document.body.classList.remove("posts-page-active");
    };
  }, []);

  const visiblePosts = posts.filter((post) =>
    selectedCategory === "All" || post.category.toLowerCase() === selectedCategory.toLowerCase()
  );
  const loop = !mobile && selectedCategory === "All";
  const columns = mobile
    ? [0, 1].map((index) => visiblePosts.filter((_, i) => i % 2 === index))
    : [1, 2, 3].map((col) => visiblePosts.filter((p) => p.col === col));

  useEffect(() => {
    if (!loop) return;
    const container = containerRef.current;
    const colRefs = [col1Ref.current, col2Ref.current, col3Ref.current].filter(
      Boolean
    ) as HTMLDivElement[];

    if (!container || colRefs.length === 0) return;

    const colStates = colRefs.map((col) => {
      const inner = col.querySelector<HTMLElement>(".masonry__col-inner");
      return {
        element: col,
        inner,
        groupHeight: 0,
      };
    });

    const measureColumns = () => {
      colStates.forEach((state) => {
        if (!state.inner) return;
        const visibleCards = Array.from(
          state.inner.querySelectorAll<HTMLElement>(
            ".post-card:not([aria-hidden='true'])"
          )
        ).filter((card) => card.style.display !== "none");

        let h = 0;
        visibleCards.forEach((card) => {
          h += card.getBoundingClientRect().height;
        });
        const gap = parseFloat(getComputedStyle(state.inner).gap) || 24;
        h += gap * visibleCards.length;
        state.groupHeight = h;
      });
    };

    let lastScrollTop = 5000;
    container.scrollTop = 5000;
    measureColumns();

    const syncScroll = () => {
      const currentScrollTop = container.scrollTop;
      const delta = currentScrollTop - lastScrollTop;
      lastScrollTop = currentScrollTop;

      colStates.forEach((state, index) => {
        if (state.groupHeight === 0) return;

        const currentDelta = index === 1 ? -delta : delta;
        const height = state.groupHeight;
        const offset = state.element.scrollTop + currentDelta;
        state.element.scrollTop = ((offset % height) + height) % height;
      });

      if (currentScrollTop < 2000 || currentScrollTop > 8000) {
        container.scrollTop = 5000;
        lastScrollTop = 5000;
      }
    };

    container.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", measureColumns);

    return () => {
      container.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", measureColumns);
    };
  }, [loop, posts]);

  // Sidebar highlight & drum scroll
  useEffect(() => {
    const sidebarViewport = sidebarViewportRef.current;
    const sidebarHighlight = sidebarHighlightRef.current;
    if (!sidebarViewport || !sidebarHighlight || mobile) return;
    const active = sidebarViewport.querySelector(".sidebar__item--active");
    active?.scrollIntoView({ block: "center" });

    const updateCenteredItem = () => {
      const items = sidebarViewport.querySelectorAll<HTMLElement>(
        ".sidebar__item"
      );
      const viewportRect = sidebarViewport.getBoundingClientRect();
      const centerY = viewportRect.top + viewportRect.height / 2;
      let closestItem: HTMLElement | null = null;
      let closestDist = Infinity;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const itemRect = item.getBoundingClientRect();
        const itemCenterY = itemRect.top + itemRect.height / 2;
        const dist = Math.abs(itemCenterY - centerY);
        if (dist < closestDist) {
          closestDist = dist;
          closestItem = item;
        }
      }

      items.forEach((item) => {
        item.classList.toggle("sidebar__item--active", item === closestItem);
      });

      if (closestItem) {
        const itemRect = closestItem.getBoundingClientRect();
        const paddingX = 16;
        const paddingY = 4;
        sidebarHighlight.style.width = `${Math.round(
          itemRect.width + paddingX
        )}px`;
        sidebarHighlight.style.height = `${Math.round(
          itemRect.height + paddingY
        )}px`;

        const cat = closestItem.textContent?.trim() || "All";
        setSelectedCategory(cat);
      }
    };

    sidebarViewport.addEventListener("scroll", updateCenteredItem, {
      passive: true,
    });
    window.addEventListener("resize", updateCenteredItem);
    updateCenteredItem();

    return () => {
      sidebarViewport.removeEventListener("scroll", updateCenteredItem);
      window.removeEventListener("resize", updateCenteredItem);
    };
  }, [mobile, categories]);

  const handleCategoryClick = (cat: string, e: React.MouseEvent<HTMLElement>) => {
    setSelectedCategory(cat);
    e.currentTarget.scrollIntoView({
      behavior: "smooth",
      block: mobile ? "nearest" : "center",
      inline: "center",
    });
  };

  const renderCard = (p: PostItem, isAriaHidden = false) => {
    return (
      <Link
        key={`${p.id}-${isAriaHidden ? "hidden" : "visible"}`}
        to={`/posts/${p.slug}`}
        className="post-card"
        data-category={p.category}
        tabIndex={isAriaHidden ? -1 : undefined}
        aria-hidden={isAriaHidden ? "true" : undefined}
        aria-label={isAriaHidden ? undefined : `View ${p.title}`}
      >
        <div
          className="post-card__image-container"
          style={{ aspectRatio: p.aspect }}
        >
          {p.image ? (
            <img
              src={p.image}
              alt={p.title}
              className="post-card__img"
              loading="lazy"
            />
          ) : (
            <div className="post-card__placeholder">
              <span className="post-card__placeholder-category">
                {p.category}
              </span>
              <span className="post-card__placeholder-title">{p.title}</span>
              <span className="post-card__placeholder-hint">
                + Upload Image
              </span>
            </div>
          )}
        </div>
        <div className="post-card__info">
          <span className="post-card__title-label">{p.title}</span>
          <span className="post-card__category-badge">{p.category}</span>
        </div>
      </Link>
    );
  };

  return (
    <>
      <div className="posts-header-wrapper">
        <HeaderNav currentLabel="Posts" currentHref="/posts" />
      </div>

      <main className="posts-page">
        {visiblePosts.length === 0 ? (
          <div className="empty-posts">
            <p className="empty-posts__message">no uploads</p>
          </div>
        ) : (
          <div
            key={mobile ? "mobile" : selectedCategory}
            ref={containerRef}
            className={loop ? "masonry-container" : "masonry-container masonry-container--static"}
            data-masonry-container
          >
            {/* masonry grid */}
            <div className="masonry">
              {columns.map((items, index) => (
                <div key={index} ref={[col1Ref, col2Ref, col3Ref][index]} className="masonry__col" data-col>
                  <div className="masonry__col-inner">
                    {items.map((post) => renderCard(post))}
                    {loop && items.map((post) => renderCard(post, true))}
                  </div>
                </div>
              ))}
            </div>
            {loop && <div className="scroll-mimic" />}
          </div>
        )}

        {/* category sidebar */}
        <nav className="sidebar" aria-label="Post categories">
          <div ref={sidebarHighlightRef} className="sidebar-highlight"></div>
          <div
            ref={sidebarViewportRef}
            className="sidebar-viewport"
            data-sidebar-viewport
          >
            <div className="sidebar__inner">
              {categories.map((cat) => (
                <button
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  key={cat}
                  className={`sidebar__item ${
                    selectedCategory === cat ? "sidebar__item--active" : ""
                  }`}
                  onClick={(e) => handleCategoryClick(cat, e)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </nav>
      </main>
    </>
  );
};
