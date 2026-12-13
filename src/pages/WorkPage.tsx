import React, { useLayoutEffect, useRef, useMemo } from "react";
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

  useLayoutEffect(() => {
    document.title = "Work — Ashish Gajjar";
    document.body.classList.add("work-page-active");

    const columnViewport = colVPRef.current;
    const rowViewport = rowVPRef.current;
    const stage = columnViewport?.parentElement;
    if (!columnViewport || !rowViewport || !stage) return;

    // Both tracks share the center, so only one can be moving at a time.
    const makeTrack = (viewport: HTMLElement, vertical: boolean, count: number) => {
      const cards = Array.from(viewport.querySelectorAll<HTMLElement>(".card"));
      const position = () => vertical ? viewport.scrollTop : viewport.scrollLeft;
      const move = (value: number) => {
        if (vertical) viewport.scrollTop = value;
        else viewport.scrollLeft = value;
      };
      const snap = (card: HTMLElement) => vertical
        ? card.offsetTop - (viewport.clientHeight - card.offsetHeight) / 2
        : card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
      return { viewport, vertical, cards, count, position, move, snap, index: count * 2 };
    };

    const column = makeTrack(columnViewport, true, printFolders.length);
    const row = makeTrack(rowViewport, false, digitalFolders.length);
    type Track = typeof row;
    let active = row.count ? row : column;
    let animation: number | null = null;

    const paint = () => {
      for (const track of [column, row]) {
        const { viewport, vertical, cards, index } = track;
        const halfSpan = (vertical ? viewport.clientHeight : viewport.clientWidth) / 2;
        const position = track.position();
        viewport.style.zIndex = track === active ? "10" : "2";
        cards.forEach((card, i) => {
          // Use layout coordinates, unaffected by the perspective transform.
          const offset = (track.snap(card) - position) / (halfSpan || 1);
          const ratio = Math.min(1, Math.abs(offset));
          const angle = Math.sign(offset) * ratio * 20;
          card.style.setProperty(vertical ? "--card-rotate-x" : "--card-rotate-y",
            `${vertical ? angle : -angle}deg`);
          card.style.setProperty("--card-scale", String(1 - ratio * 0.08));
          card.style.setProperty("--card-z-index", String(Math.round(100 - ratio * 80)));
          card.style.visibility = track !== active && i === index ? "hidden" : "visible";
        });
      }
    };

    const center = (track: Track) => {
      if (!track.count) return;
      // Return to the equivalent card in the middle copy of the loop.
      if (track.index < track.count || track.index >= 4 * track.count) {
        track.index = 2 * track.count + (track.index % track.count);
      }
      track.move(track.snap(track.cards[track.index]));
    };

    const stopAnimation = () => {
      if (animation === null) return;
      cancelAnimationFrame(animation);
      animation = null;
    };

    const scrollToCard = (track: Track, index: number) => {
      if (!track.count) return;
      stopAnimation();
      if (track !== active) {
        // Finish the outgoing track before handing over the center slot.
        center(active);
        active = track;
      }

      track.index = Math.max(0, Math.min(track.cards.length - 1, index));
      const start = track.position();
      const distance = track.snap(track.cards[track.index]) - start;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - startTime) / 650));
        if (t < 1 && Math.abs(distance) >= 0.5) {
          track.move(start + distance * (1 - Math.pow(1 - t, 4)));
          animation = requestAnimationFrame(step);
        } else {
          center(track);
          animation = null;
        }
        paint();
      };
      step(startTime);
    };

    scrollFnRef.current = (vertical, index) => scrollToCard(vertical ? column : row, index);

    const advance = (vertical: boolean, direction: number) => {
      const track = vertical ? column : row;
      if (!track.count) return;
      // Base rapid input on the nearest card, even during a glide.
      const position = track.position();
      let closest = track.index;
      track.cards.forEach((card, i) => {
        if (Math.abs(track.snap(card) - position) < Math.abs(track.snap(track.cards[closest]) - position)) {
          closest = i;
        }
      });
      scrollToCard(track, closest + direction);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || animation !== null) return;
      const track = event.currentTarget === rowViewport ? row : column;
      if (active === track || !track.count) return;
      active = track;
      paint();
    };

    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
      const track = event.currentTarget === rowViewport ? row : column;
      const index = track.cards.indexOf(event.target);
      if (index >= 0) scrollToCard(track, index);
    };

    for (const { viewport } of [column, row]) {
      viewport.addEventListener("pointermove", onPointerMove);
      viewport.addEventListener("focusin", onFocus);
    }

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

    let wheelTrack: Track | null = null;
    let lastWheel = -Infinity;
    let lastStep = -Infinity;
    let accumulatedDelta = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const dx = Math.abs(e.deltaX);
      const dy = Math.abs(e.deltaY);
      if (Math.max(dx, dy) < 1.5) return;

      const now = performance.now();
      // Keep diagonal trackpad noise from switching axes mid-gesture.
      if (!wheelTrack || now - lastWheel > 160) {
        const overSideCard = rowViewport.contains(e.target as Node) &&
          Math.abs(e.clientX - stage.clientWidth / 2) > row.cards[0]?.offsetWidth / 2;
        const horizontal = e.shiftKey || dx > dy || overSideCard;
        const next = row.count && (horizontal || !column.count) ? row : column;
        if (next !== wheelTrack) lastStep = -Infinity;
        wheelTrack = next;
        accumulatedDelta = 0;
      }
      lastWheel = now;
      if (now - lastStep < 380) return;

      const delta = dx > dy ? e.deltaX : e.deltaY;
      if (delta * accumulatedDelta < 0) accumulatedDelta = 0;
      accumulatedDelta += delta * (e.deltaMode === 0 ? 1 : 40);
      if (Math.abs(accumulatedDelta) < 25) return;

      advance(wheelTrack.vertical, Math.sign(accumulatedDelta));
      lastStep = now;
      accumulatedDelta = 0;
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
      stopAnimation();
      center(column);
      center(row);
      paint();
      fitCardTitles();
    };

    window.addEventListener("resize", onResize, { passive: true });
    document.fonts.addEventListener("loadingdone", fitCardTitles);
    onResize();

    return () => {
      scrollFnRef.current = null;
      document.body.classList.remove("work-page-active");
      stopAnimation();
      for (const { viewport } of [column, row]) {
        viewport.removeEventListener("pointermove", onPointerMove);
        viewport.removeEventListener("focusin", onFocus);
      }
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
