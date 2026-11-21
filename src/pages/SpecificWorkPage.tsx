import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { HeaderNav } from "../components/HeaderNav";
import { useData } from "../context/DataContext";
import "../styles/specificwork.css";

export const SpecificWorkPage: React.FC = () => {
  const { projects } = useData();
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLAnchorElement>(null);
  const col1Ref = useRef<HTMLDivElement>(null);
  const col2Ref = useRef<HTMLDivElement>(null);

  const heroProject =
    projects.find((p) => p.isHero) ||
    projects[0] || {
      id: "fallback",
      slug: "fallback",
      title: "Hero Showcase",
      mediaType: "Print Media",
      category: "Branding",
      isHero: true,
      aspect: "16/9",
      col: 1,
      content: "",
    };
  const subProjects = projects.filter((p) => p.id !== heroProject.id);

  useEffect(() => {
    document.title = "Work — Ashish Gajjar";
    document.body.classList.add("specific-page-active");

    const container = containerRef.current;
    const heroContainer = heroRef.current;
    const columns = [col1Ref.current, col2Ref.current].filter(
      Boolean
    ) as HTMLDivElement[];

    if (!container || columns.length === 0) return;

    const colStates = columns.map((col) => {
      const inner = col.querySelector<HTMLElement>(".sub-projects-col-inner");
      const cards = inner
        ? Array.from(
            inner.querySelectorAll<HTMLElement>(
              ".layout-card:not([aria-hidden='true'])"
            )
          )
        : [];
      if (inner) inner.style.willChange = "transform";
      return { element: col, inner, cards, groupHeight: 0 };
    });

    let heroScrollLimit = 0;
    let targetScroll = 0;
    let currentScroll = 0;
    let animating = false;
    let animId: number | null = null;
    const LERP = 0.08;
    const SCROLL_SPEED = 0.5;

    const measure = () => {
      colStates.forEach((state) => {
        if (!state.inner) return;
        let h = 0;
        state.cards.forEach((card) => {
          h += card.getBoundingClientRect().height;
        });
        const gap = parseFloat(getComputedStyle(state.inner).gap) || 32;
        h += gap * state.cards.length;
        state.groupHeight = h;
      });
      if (heroContainer) {
        heroScrollLimit = heroContainer.offsetHeight + 32;
      }
    };

    const syncColumns = (scrollY: number) => {
      colStates.forEach((state) => {
        if (!state.inner || state.groupHeight <= 0) return;
        let offset = 0;
        if (scrollY >= heroScrollLimit) {
          offset = -((scrollY - heroScrollLimit) % state.groupHeight);
        }
        state.inner.style.transform = `translateY(${offset}px)`;
      });
    };

    const animate = () => {
      currentScroll += (targetScroll - currentScroll) * LERP;

      if (Math.abs(targetScroll - currentScroll) < 0.5) {
        currentScroll = targetScroll;
      }

      const maxScroll = container.scrollHeight - container.clientHeight;
      currentScroll = Math.max(0, Math.min(currentScroll, maxScroll));

      container.scrollTop = currentScroll;
      syncColumns(currentScroll);

      const first = colStates[0];
      if (first && first.groupHeight > 0 && currentScroll > 6000) {
        const remainder =
          (currentScroll - heroScrollLimit) % first.groupHeight;
        const resetTo = heroScrollLimit + remainder;
        if (currentScroll - resetTo > first.groupHeight) {
          currentScroll = resetTo;
          targetScroll = resetTo;
          container.scrollTop = resetTo;
        }
      }

      if (Math.abs(targetScroll - currentScroll) > 0.5) {
        animId = requestAnimationFrame(animate);
      } else {
        animating = false;
      }
    };

    const startAnimation = () => {
      if (!animating) {
        animating = true;
        animId = requestAnimationFrame(animate);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 900) return;
      e.preventDefault();
      targetScroll += e.deltaY * SCROLL_SPEED;
      const maxScroll = container.scrollHeight - container.clientHeight;
      targetScroll = Math.max(0, Math.min(targetScroll, maxScroll));
      startAnimation();
    };

    const onScroll = () => {
      if (!animating) {
        currentScroll = container.scrollTop;
        targetScroll = currentScroll;
        syncColumns(currentScroll);
      }
    };

    document.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);

    // Initial measurement
    measure();
    container.scrollTop = 0;
    currentScroll = 0;
    targetScroll = 0;

    // Image load tracking
    const images = container.querySelectorAll("img");
    let loaded = 0;
    const onImgLoad = () => {
      loaded++;
      if (loaded >= images.length) measure();
    };
    images.forEach((img) => {
      if (img.complete) {
        loaded++;
      } else {
        img.addEventListener("load", onImgLoad);
        img.addEventListener("error", onImgLoad);
      }
    });

    return () => {
      document.body.classList.remove("specific-page-active");
      document.removeEventListener("wheel", onWheel);
      container.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [heroProject, projects]);

  return (
    <main className="specific-page">
      <HeaderNav currentLabel="Work" currentHref="/work" />

      {projects.length === 0 ? (
        <div className="empty-posts">
          <p className="empty-posts__message">no uploads</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="showcase-container"
          data-showcase-container
        >
          {heroProject && (
            <Link
              ref={heroRef}
              to={`/specificwork/${heroProject.slug}`}
              className="layout-card hero-container"
              aria-label={`View ${heroProject.title}`}
            >
              {heroProject.image ? (
                <img
                  src={heroProject.image}
                  alt={heroProject.title}
                  className="post-card__img"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div className="visual-placeholder">
                  <span>{heroProject.title}</span>
                </div>
              )}
            </Link>
          )}

          <section
            className="sub-projects-grid"
            aria-label="Sub project visuals"
          >
            {/* Column 1 */}
            <div ref={col1Ref} className="sub-projects-col" data-col>
              <div className="sub-projects-col-inner">
                {subProjects
                  .filter((p) => p.col === 1)
                  .map((p) => (
                    <Link
                      key={`col1-${p.id}`}
                      to={`/specificwork/${p.slug}`}
                      className="layout-card"
                      aria-label={`View ${p.title}`}
                    >
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          className="post-card__img"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div className="visual-placeholder">
                          <span>{p.title}</span>
                        </div>
                      )}
                    </Link>
                  ))}
                {subProjects
                  .filter((p) => p.col === 1)
                  .map((p) => (
                    <Link
                      key={`col1-dup-${p.id}`}
                      to={`/specificwork/${p.slug}`}
                      className="layout-card"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          className="post-card__img"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div className="visual-placeholder">
                          <span>{p.title}</span>
                        </div>
                      )}
                    </Link>
                  ))}
              </div>
            </div>

            {/* Column 2 */}
            <div ref={col2Ref} className="sub-projects-col" data-col>
              <div className="sub-projects-col-inner">
                {subProjects
                  .filter((p) => p.col === 2)
                  .map((p) => (
                    <Link
                      key={`col2-${p.id}`}
                      to={`/specificwork/${p.slug}`}
                      className="layout-card"
                      aria-label={`View ${p.title}`}
                    >
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          className="post-card__img"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div className="visual-placeholder">
                          <span>{p.title}</span>
                        </div>
                      )}
                    </Link>
                  ))}
                {subProjects
                  .filter((p) => p.col === 2)
                  .map((p) => (
                    <Link
                      key={`col2-dup-${p.id}`}
                      to={`/specificwork/${p.slug}`}
                      className="layout-card"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          className="post-card__img"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div className="visual-placeholder">
                          <span>{p.title}</span>
                        </div>
                      )}
                    </Link>
                  ))}
              </div>
            </div>
          </section>

          <div className="scroll-mimic" />
        </div>
      )}
    </main>
  );
};
