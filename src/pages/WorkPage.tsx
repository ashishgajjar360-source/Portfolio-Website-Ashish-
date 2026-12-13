import React, { useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { HeaderNav } from "../components/HeaderNav";
import { PerspectiveBg } from "../components/PerspectiveBg";
import { useData } from "../context/DataContext";
import "../styles/work-page.css";

function folderUrl(mediaType: string, category: string) {
  return `/specificwork?${new URLSearchParams({ mediaType, category })}`;
}

export const WorkPage: React.FC = () => {
  const { printFolders, digitalFolders } = useData();

  // Duplicate lists 5 times for seamless infinite looping
  const loopedPrintMediaFolders = useMemo(
    () => Array(5).fill(printFolders).flat(),
    [printFolders]
  );
  const loopedDigitalMediaFolders = useMemo(
    () => Array(5).fill(digitalFolders).flat(),
    [digitalFolders]
  );

  const colVPRef = useRef<HTMLDivElement>(null);
  const rowVPRef = useRef<HTMLDivElement>(null);
  const scrollFnRef = useRef<((isVertical: boolean, idx: number) => void) | null>(null);

  useEffect(() => {
    document.title = "Work — Ashish Gajjar";
    document.body.classList.add("work-page-active");

    const columnViewport = colVPRef.current;
    const rowViewport = rowVPRef.current;
    const stage = columnViewport?.parentElement;
    if (!columnViewport || !rowViewport || !stage) return;

    let activeAxis: "column" | "row" = "row";
    let rAFId: number | null = null;
    let colAnimId: number | null = null;
    let rowAnimId: number | null = null;
    let lastScrollTime = -Infinity;
    let accumulatedDelta = 0;
    let resetDeltaTimer: ReturnType<typeof setTimeout> | null = null;

    const setContainerZIndex = (axis: "column" | "row") => {
      if (axis === "row" && !digitalFolders.length) axis = "column";
      if (axis === "column" && !printFolders.length) axis = "row";
      activeAxis = axis;
      if (axis === "column") {
        columnViewport.style.zIndex = "10";
        rowViewport.style.zIndex = "2";
      } else {
        rowViewport.style.zIndex = "10";
        columnViewport.style.zIndex = "2";
      }
    };

    const checkColumnLoop = () => {
      const cards = columnViewport.querySelectorAll<HTMLElement>(".card");
      const count = parseInt(columnViewport.dataset.count || "4", 10);
      if (!count || cards.length < count * 3) return;

      const setLength = cards[count].offsetTop - cards[0].offsetTop;
      if (!setLength) return;

      if (columnViewport.scrollTop < setLength * 1) {
        columnViewport.scrollTop += setLength * 2;
      } else if (columnViewport.scrollTop > setLength * 3) {
        columnViewport.scrollTop -= setLength * 2;
      }
    };

    const checkRowLoop = () => {
      const cards = rowViewport.querySelectorAll<HTMLElement>(".card");
      const count = parseInt(rowViewport.dataset.count || "7", 10);
      if (!count || cards.length < count * 3) return;

      const setLength = cards[count].offsetLeft - cards[0].offsetLeft;
      if (!setLength) return;

      if (rowViewport.scrollLeft < setLength * 1) {
        rowViewport.scrollLeft += setLength * 2;
      } else if (rowViewport.scrollLeft > setLength * 3) {
        rowViewport.scrollLeft -= setLength * 2;
      }
    };

    const getCardSnapScroll = (
      viewport: HTMLElement,
      card: HTMLElement,
      isVertical: boolean
    ): number => {
      if (isVertical) {
        return card.offsetTop - (viewport.clientHeight - card.offsetHeight) / 2;
      } else {
        return card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
      }
    };

    const getActiveCardIndex = (
      viewport: HTMLElement,
      isVertical: boolean
    ): number => {
      const cards = viewport.querySelectorAll<HTMLElement>(".card");
      if (!cards.length) return 0;
      const currentScroll = isVertical ? viewport.scrollTop : viewport.scrollLeft;
      const vpCenter = isVertical
        ? currentScroll + viewport.clientHeight / 2
        : currentScroll + viewport.clientWidth / 2;

      let closestIndex = 0;
      let minDiff = Infinity;

      cards.forEach((card, idx) => {
        const cardCenter = isVertical
          ? card.offsetTop + card.offsetHeight / 2
          : card.offsetLeft + card.offsetWidth / 2;
        const diff = Math.abs(cardCenter - vpCenter);
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = idx;
        }
      });

      return closestIndex;
    };

    const smoothScrollToCard = (
      viewport: HTMLElement,
      isVertical: boolean,
      targetIndex: number,
      duration = 650
    ) => {
      const cards = viewport.querySelectorAll<HTMLElement>(".card");
      if (!cards.length) return;

      const clampedIndex = Math.max(0, Math.min(cards.length - 1, targetIndex));
      const targetCard = cards[clampedIndex];
      const targetScroll = getCardSnapScroll(viewport, targetCard, isVertical);
      const startScroll = isVertical ? viewport.scrollTop : viewport.scrollLeft;
      const distance = targetScroll - startScroll;

      if (Math.abs(distance) < 0.5) return;

      if (isVertical) {
        if (colAnimId) cancelAnimationFrame(colAnimId);
      } else {
        if (rowAnimId) cancelAnimationFrame(rowAnimId);
      }

      // Temporarily disable CSS scroll-snap while animating so it glides smoothly
      viewport.style.scrollSnapType = "none";

      const startTime = performance.now();
      // Silky smooth easeOutQuart easing
      const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutQuart(progress);

        const newPos = startScroll + distance * eased;

        if (isVertical) {
          viewport.scrollTop = newPos;
        } else {
          viewport.scrollLeft = newPos;
        }

        updateAllCards();

        if (progress < 1) {
          if (isVertical) {
            colAnimId = requestAnimationFrame(step);
          } else {
            rowAnimId = requestAnimationFrame(step);
          }
        } else {
          // Exactly arrived at target card center
          if (isVertical) {
            viewport.scrollTop = targetScroll;
            viewport.style.scrollSnapType = "y mandatory";
            checkColumnLoop();
            colAnimId = null;
          } else {
            viewport.scrollLeft = targetScroll;
            viewport.style.scrollSnapType = "x mandatory";
            checkRowLoop();
            rowAnimId = null;
          }
          updateAllCards();
        }
      };

      if (isVertical) {
        colAnimId = requestAnimationFrame(step);
      } else {
        rowAnimId = requestAnimationFrame(step);
      }
    };

    scrollFnRef.current = (isVertical: boolean, idx: number) => {
      const vp = isVertical ? columnViewport : rowViewport;
      setContainerZIndex(isVertical ? "column" : "row");
      smoothScrollToCard(vp, isVertical, idx, 650);
    };

    const initLoopScroll = () => {
      const colCards = columnViewport.querySelectorAll<HTMLElement>(".card");
      const colCount = parseInt(columnViewport.dataset.count || "4", 10);
      if (colCount && colCards.length >= colCount * 3) {
        const colSetLength = colCards[colCount].offsetTop - colCards[0].offsetTop;
        if (colSetLength && columnViewport.scrollTop < colSetLength) {
          const midCardIndex = colCount * 2;
          columnViewport.scrollTop =
            colCards[midCardIndex].offsetTop -
            (columnViewport.clientHeight - colCards[midCardIndex].offsetHeight) / 2;
        }
      }

      const rowCards = rowViewport.querySelectorAll<HTMLElement>(".card");
      const rowCount = parseInt(rowViewport.dataset.count || "7", 10);
      if (rowCount && rowCards.length >= rowCount * 3) {
        const rowSetLength = rowCards[rowCount].offsetLeft - rowCards[0].offsetLeft;
        if (rowSetLength && rowViewport.scrollLeft < rowSetLength) {
          const midCardIndex = rowCount * 2;
          rowViewport.scrollLeft =
            rowCards[midCardIndex].offsetLeft -
            (rowViewport.clientWidth - rowCards[midCardIndex].offsetWidth) / 2;
        }
      }
    };

    const updateCardsInViewport = (
      viewport: HTMLElement,
      isVertical: boolean,
      isInactiveAxis: boolean
    ) => {
      const cards = viewport.querySelectorAll<HTMLElement>(".card");
      if (!cards.length) return;

      const vpRect = viewport.getBoundingClientRect();
      const vpCenter = isVertical
        ? vpRect.top + vpRect.height / 2
        : vpRect.left + vpRect.width / 2;
      const halfSpan = isVertical ? vpRect.height / 2 : vpRect.width / 2;

      cards.forEach((card) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenter = isVertical
          ? cardRect.top + cardRect.height / 2
          : cardRect.left + cardRect.width / 2;

        const offset = (cardCenter - vpCenter) / (halfSpan || 1);
        const distRatio = Math.min(1, Math.abs(offset));
        const direction = offset < 0 ? 1 : -1;

        if (isVertical) {
          const rotateX = -direction * distRatio * 20;
          const scale = 1 - distRatio * 0.08;
          card.style.setProperty("--card-rotate-x", `${rotateX.toFixed(2)}deg`);
          card.style.setProperty("--card-rotate-y", "0deg");
          card.style.setProperty("--card-scale", scale.toFixed(3));
        } else {
          const rotateY = direction * distRatio * 20;
          const scale = 1 - distRatio * 0.08;
          card.style.setProperty("--card-rotate-x", "0deg");
          card.style.setProperty("--card-rotate-y", `${rotateY.toFixed(2)}deg`);
          card.style.setProperty("--card-scale", scale.toFixed(3));
        }

        const zIndex = Math.max(1, Math.round(100 - distRatio * 80));
        card.style.setProperty("--card-z-index", String(zIndex));

        if (isInactiveAxis) {
          const opacity = Math.min(1, Math.max(0, distRatio / 0.4));
          card.style.opacity = opacity.toFixed(2);
          card.style.pointerEvents = opacity < 0.1 ? "none" : "auto";
        } else {
          card.style.opacity = "1";
          card.style.pointerEvents = "auto";
        }
      });
    };

    const updateAllCards = () => {
      rAFId = null;
      updateCardsInViewport(columnViewport, true, activeAxis !== "column");
      updateCardsInViewport(rowViewport, false, activeAxis !== "row");
    };

    const requestCardsUpdate = () => {
      if (!rAFId) {
        rAFId = requestAnimationFrame(updateAllCards);
      }
    };

    // Native scroll listeners (for touch swipe or direct interaction)
    const onColScroll = () => {
      if (!colAnimId) {
        setContainerZIndex("column");
        checkColumnLoop();
        requestCardsUpdate();
      }
    };

    const onRowScroll = () => {
      if (!rowAnimId) {
        setContainerZIndex("row");
        checkRowLoop();
        requestCardsUpdate();
      }
    };

    columnViewport.addEventListener("scroll", onColScroll, { passive: true });
    rowViewport.addEventListener("scroll", onRowScroll, { passive: true });

    // Only actual pointer movement should change the active axis. Animated
    // cards can otherwise pass under a stationary cursor and steal focus.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const axis = event.currentTarget === rowViewport ? "row" : "column";
      if (axis === activeAxis) return;
      setContainerZIndex(axis);
      requestCardsUpdate();
    };

    columnViewport.addEventListener("pointermove", onPointerMove);
    rowViewport.addEventListener("pointermove", onPointerMove);

    const advance = (vertical: boolean, direction: number) => {
      const viewport = vertical ? columnViewport : rowViewport;
      if (!viewport.querySelector(".card")) return;
      setContainerZIndex(vertical ? "column" : "row");
      const current = getActiveCardIndex(viewport, vertical);
      smoothScrollToCard(viewport, vertical, current + direction);
    };

    // A swipe can start over either stack, including the overlapping center.
    let touchStart: Touch | undefined;
    const onTouchStart = (event: TouchEvent) => {
      touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (!touchStart) return;
      const dx = touchStart.clientX - event.changedTouches[0].clientX;
      const dy = touchStart.clientY - event.changedTouches[0].clientY;
      touchStart = undefined;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
      const vertical = Math.abs(dy) > Math.abs(dx);
      advance(vertical, Math.sign(vertical ? dy : dx));
    };
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });

    // Smooth, controlled card-by-card wheel scrolling — slow, smooth, elegant glide
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();

      const absDx = Math.abs(e.deltaX);
      const absDy = Math.abs(e.deltaY);

      const horizontal = digitalFolders.length > 0 && (absDx > absDy || e.shiftKey);
      const rawDelta = absDx > absDy ? e.deltaX : e.deltaY;

      if (Math.abs(rawDelta) < 1.5) return;

      accumulatedDelta += rawDelta;

      const now = performance.now();
      const COOLDOWN_MS = 380; // Slow, smooth pacing between card advances
      const THRESHOLD = 25; // Responsive trigger for wheel click or swipe

      if (now - lastScrollTime > COOLDOWN_MS && Math.abs(accumulatedDelta) >= THRESHOLD) {
        const direction = accumulatedDelta > 0 ? 1 : -1;
        lastScrollTime = now;
        accumulatedDelta = 0;

        advance(!horizontal && activeAxis === "column", direction);
      }

      if (resetDeltaTimer) clearTimeout(resetDeltaTimer);
      resetDeltaTimer = setTimeout(() => {
        accumulatedDelta = 0;
      }, 180);
    };

    window.addEventListener("wheel", onWheel, { passive: false });

    // Keyboard arrow keys navigation
    const onKeyDown = (e: KeyboardEvent) => {
      const vertical = e.key === "ArrowDown" || e.key === "ArrowUp";
      if (!vertical && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      advance(vertical, e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1);
    };

    window.addEventListener("keydown", onKeyDown);

    const fitCardTitles = () => {
      stage.querySelectorAll<HTMLElement>(".card").forEach((card) => {
        const title = card.querySelector<HTMLElement>(".card__title");
        if (!title) return;

        title.style.fontSize = "";
        const maxW = card.clientWidth * 0.92;
        const currentSize = parseFloat(window.getComputedStyle(title).fontSize);

        if (title.scrollWidth > maxW) {
          title.style.fontSize = `${Math.floor(currentSize * maxW / title.scrollWidth)}px`;
        }
      });
    };

    const onResize = () => {
      updateAllCards();
      fitCardTitles();
    };

    window.addEventListener("resize", onResize, { passive: true });
    document.fonts.addEventListener("loadingdone", fitCardTitles);

    // Initial state
    setContainerZIndex("row");
    initLoopScroll();
    updateAllCards();
    fitCardTitles();

    const timer = setTimeout(() => {
      initLoopScroll();
      updateAllCards();
      fitCardTitles();
    }, 100);

    return () => {
      scrollFnRef.current = null;
      document.body.classList.remove("work-page-active");
      clearTimeout(timer);
      if (resetDeltaTimer) clearTimeout(resetDeltaTimer);
      if (rAFId) cancelAnimationFrame(rAFId);
      if (colAnimId) cancelAnimationFrame(colAnimId);
      if (rowAnimId) cancelAnimationFrame(rowAnimId);
      columnViewport.removeEventListener("scroll", onColScroll);
      rowViewport.removeEventListener("scroll", onRowScroll);
      columnViewport.removeEventListener("pointermove", onPointerMove);
      rowViewport.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      document.fonts.removeEventListener("loadingdone", fitCardTitles);
    };
  }, [printFolders, digitalFolders]);

  const handleCardClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    isVertical: boolean,
    idx: number
  ) => {
    const vp = isVertical ? colVPRef.current : rowVPRef.current;
    if (!vp) return;
    const cards = vp.querySelectorAll<HTMLElement>(".card");
    const targetCard = cards[idx];
    if (!targetCard) return;

    const vpCenter = isVertical
      ? vp.scrollTop + vp.clientHeight / 2
      : vp.scrollLeft + vp.clientWidth / 2;
    const cardCenter = isVertical
      ? targetCard.offsetTop + targetCard.offsetHeight / 2
      : targetCard.offsetLeft + targetCard.offsetWidth / 2;

    // If card is more than 40px away from center, smoothly glide to center it first instead of jumping away
    if (Math.abs(cardCenter - vpCenter) > 40) {
      e.preventDefault();
      scrollFnRef.current?.(isVertical, idx);
    }
  };

  return (
    <main className="cross-stage">
      <div className="work-header-wrapper">
        <HeaderNav currentLabel="Work" currentHref="/work" />
      </div>

      <PerspectiveBg />

      {/* Cross Layout Wrapper */}
      <div className="cross-stage__inner">
        {/* Vertical Column (Print Media Cards) */}
        <div
          ref={colVPRef}
          className="cross-column-viewport"
          data-column-viewport
          data-count={printFolders.length}
        >
          <div className="cross-column-track">
            {loopedPrintMediaFolders.map((folder, idx) => (
              <Link
                key={`print-${idx}`}
                to={folderUrl("Print Media", folder.name)}
                className="card"
                onClick={(e) => handleCardClick(e, true, idx)}
                aria-label={`View ${folder.name} in Print Media`}
              >
                <h4 className="frame__nav">Print Media</h4>
                <p className="card__intro">
                  {folder.intro.map((line: string, i: number) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < folder.intro.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
                <p className="card__title">{folder.name}</p>
                <p className="card__tagline">{folder.tagline}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Horizontal Row (Digital Media Cards) */}
        <div
          ref={rowVPRef}
          className="cross-row-viewport"
          data-row-viewport
          data-count={digitalFolders.length}
        >
          <div className="cross-row-track">
            {loopedDigitalMediaFolders.map((folder, idx) => (
              <Link
                key={`digital-${idx}`}
                to={folderUrl("Digital Media", folder.name)}
                className="card"
                onClick={(e) => handleCardClick(e, false, idx)}
                aria-label={`View ${folder.name} in Digital Media`}
              >
                <h4 className="frame__nav">Digital Media</h4>
                <p className="card__intro">
                  {folder.intro.map((line: string, i: number) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < folder.intro.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
                <p className="card__title">{folder.name}</p>
                <p className="card__tagline">{folder.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};
