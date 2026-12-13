import React, { useEffect, useRef } from "react";
import { HomeCard } from "../components/HomeCard";
import { PerspectiveBg } from "../components/PerspectiveBg";
import { homeCards } from "../data/homeCardsData";
import "../styles/home-card.css";

const loopedCards = Array(5).fill(homeCards).flat();

export const HomePage: React.FC = () => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Ashish Gajjar's Portfolio";

    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const cards = Array.from(track.querySelectorAll<HTMLElement>(".card"));
    if (!cards.length) return;

    let frameId = 0;
    const cardCount = homeCards.length;

    const checkLoop = () => {
      if (cards.length < cardCount * 3) return;
      const setLength = cards[cardCount].offsetLeft - cards[0].offsetLeft;
      if (!setLength) return;

      if (viewport.scrollLeft < setLength * 1) {
        viewport.scrollLeft += setLength * 2;
      } else if (viewport.scrollLeft > setLength * 3) {
        viewport.scrollLeft -= setLength * 2;
      }
    };

    const initLoopScroll = (force = false) => {
      if (cards.length >= cardCount * 3) {
        const setLength = cards[cardCount].offsetLeft - cards[0].offsetLeft;
        if (setLength && (force || viewport.scrollLeft === 0)) {
          const midCardIndex = cardCount * 2; // start of middle set
          viewport.scrollLeft =
            cards[midCardIndex].offsetLeft -
            (viewport.clientWidth - cards[midCardIndex].offsetWidth) / 2;
        }
      }
    };

    const updateCardPerspective = () => {
      frameId = 0;
      if (!cards.length) return;

      const viewportRect = viewport.getBoundingClientRect();
      const viewportCenter = viewportRect.left + viewportRect.width / 2;

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const offset =
          (cardCenter - viewportCenter) / (viewportRect.width / 2 || 1);
        const distance = Math.min(1, Math.abs(offset));
        const direction = offset < 0 ? 1 : -1;
        const rotateY = direction * distance * 20;
        const scale = 1 - distance * 0.08;

        card.style.setProperty("--card-rotate", `${rotateY.toFixed(2)}deg`);
        card.style.setProperty("--card-rotate-y", `${rotateY.toFixed(2)}deg`);
        card.style.setProperty("--card-scale", scale.toFixed(3));
      });
    };

    const requestCardPerspectiveUpdate = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateCardPerspective);
      }
    };

    // Initialize position and perspectives
    initLoopScroll(true);
    updateCardPerspective();

    const rafId = requestAnimationFrame(() => {
      initLoopScroll(true);
      updateCardPerspective();
    });

    const timerId = setTimeout(() => {
      initLoopScroll();
      updateCardPerspective();
    }, 60);

    const handleScroll = () => {
      checkLoop();
      requestCardPerspectiveUpdate();
    };

    const handleResize = () => {
      updateCardPerspective();
    };

    // Small wheel deltas snap straight back to the current card. Accumulate
    // them and scroll to the next snap point once per gesture.
    let wheelDelta = 0;
    let lastWheel = -Infinity;
    let lastStep = -Infinity;
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 180 || wheelDelta * e.deltaY < 0) wheelDelta = 0;
      lastWheel = now;
      if (now - lastStep < 350) return;
      wheelDelta += e.deltaY * (e.deltaMode === 0 ? 1 : 40);
      if (Math.abs(wheelDelta) < 25) return;
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      viewport.scrollBy({ left: Math.sign(wheelDelta) * step, behavior: "smooth" });
      lastStep = now;
      wheelDelta = 0;
    };

    viewport.addEventListener("scroll", handleScroll, { passive: true });
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      viewport.removeEventListener("scroll", handleScroll);
      viewport.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return (
    <main className="frame">
      <PerspectiveBg />

      <section className="scroller" aria-label="Horizontal portfolio cards">
        <div
          ref={viewportRef}
          className="scroller__viewport"
          data-scroller-viewport
          data-count={homeCards.length}
        >
          <div ref={trackRef} className="scroller__track" data-scroller-track>
            {loopedCards.map((card, idx) => (
              <HomeCard key={idx} {...card} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
