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

  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const customCats = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    const defaults = ["All", "Graphic", "Typography", "Photography", "Sketching", "Branding", "Packaging", "Edits"];
    return Array.from(new Set([...defaults, ...customCats]));
  }, [posts]);

  useEffect(() => {
    document.title = "Posts — Ashish Gajjar";
    document.body.classList.add("posts-page-active");
    return () => {
      document.body.classList.remove("posts-page-active");
    };
  }, []);

  useEffect(() => {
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

    const setInitialPositions = () => {
      measureColumns();
      colStates.forEach((state) => {
        if (state.groupHeight > 0) {
          state.element.scrollTop = state.groupHeight;
        }
      });
    };

    let lastScrollTop = 5000;
    container.scrollTop = 5000;
    setInitialPositions();

    const syncScroll = () => {
      const currentScrollTop = container.scrollTop;
      const delta = currentScrollTop - lastScrollTop;
      lastScrollTop = currentScrollTop;

      colStates.forEach((state, index) => {
        if (state.groupHeight === 0) return;

        const currentDelta = index === 1 ? -delta : delta;
        let newScrollTop = state.element.scrollTop + currentDelta;

        if (newScrollTop <= 0) {
          newScrollTop += state.groupHeight;
        } else if (
          newScrollTop >=
          state.groupHeight * 2 - state.element.clientHeight
        ) {
          newScrollTop -= state.groupHeight;
        }

        state.element.scrollTop = newScrollTop;
      });

      if (currentScrollTop < 2000 || currentScrollTop > 8000) {
        container.scrollTop = 5000;
        lastScrollTop = 5000;
      }
    };

    const handleResize = () => {
      measureColumns();
    };

    container.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      container.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [selectedCategory]);

  // Sidebar highlight & drum scroll
  useEffect(() => {
    const sidebarViewport = sidebarViewportRef.current;
    const sidebarHighlight = sidebarHighlightRef.current;
    if (!sidebarViewport || !sidebarHighlight) return;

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
  }, []);

  const handleCategoryClick = (cat: string, e: React.MouseEvent<HTMLElement>) => {
    setSelectedCategory(cat);
    e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const isVisible = (postCategory: string) => {
    return (
      selectedCategory === "All" ||
      postCategory.toLowerCase() === selectedCategory.toLowerCase()
    );
  };

  const renderCard = (p: PostItem, isAriaHidden = false) => {
    if (!isVisible(p.category)) return null;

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
        {posts.length === 0 ? (
          <div className="empty-posts">
            <p className="empty-posts__message">no uploads</p>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="masonry-container"
            data-masonry-container
          >
            {/* masonry grid */}
            <div className="masonry">
              {/* column 1 */}
              <div ref={col1Ref} className="masonry__col" data-col>
                <div className="masonry__col-inner">
                  {posts
                    .filter((p) => p.col === 1)
                    .map((p) => renderCard(p, false))}
                  {posts
                    .filter((p) => p.col === 1)
                    .map((p) => renderCard(p, true))}
                </div>
              </div>

              {/* column 2 */}
              <div ref={col2Ref} className="masonry__col" data-col>
                <div className="masonry__col-inner">
                  {posts
                    .filter((p) => p.col === 2)
                    .map((p) => renderCard(p, false))}
                  {posts
                    .filter((p) => p.col === 2)
                    .map((p) => renderCard(p, true))}
                </div>
              </div>

              {/* column 3 */}
              <div ref={col3Ref} className="masonry__col" data-col>
                <div className="masonry__col-inner">
                  {posts
                    .filter((p) => p.col === 3)
                    .map((p) => renderCard(p, false))}
                  {posts
                    .filter((p) => p.col === 3)
                    .map((p) => renderCard(p, true))}
                </div>
              </div>
            </div>

            {/* scroll height generator */}
            <div className="scroll-mimic"></div>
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
                <span
                  key={cat}
                  className={`sidebar__item ${
                    selectedCategory === cat ? "sidebar__item--active" : ""
                  }`}
                  onClick={(e) => handleCategoryClick(cat, e)}
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </nav>
      </main>
    </>
  );
};
