import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

interface HeaderNavProps {
  currentLabel?: string;
  currentHref?: string;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentLabel = "Work",
  currentHref = "/work",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, []);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav ref={navRef} className="top-nav" aria-label="Main Navigation">
      <div className="top-nav__left">
        <Link to={currentHref} className="top-nav__link-left" onClick={closeMenu}>
          • {currentLabel}
        </Link>
      </div>

      <button
        className={`hamburger-toggle ${isOpen ? "is-active" : ""}`}
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen ? "true" : "false"}
        onClick={toggleMenu}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`top-nav__right ${isOpen ? "is-open" : ""}`} data-nav-menu>
        <Link to="/" className="top-nav__link-right" id="nav-home" onClick={closeMenu}>
          Home
        </Link>
        <Link to="/work" className="top-nav__link-right" id="nav-work" onClick={closeMenu}>
          Work
        </Link>
        <Link to="/posts" className="top-nav__link-right" id="nav-posts" onClick={closeMenu}>
          Posts
        </Link>
        <Link
          to="/collections"
          className="top-nav__link-right"
          id="nav-collections"
          onClick={closeMenu}
        >
          Collections
        </Link>
      </div>
    </nav>
  );
};
