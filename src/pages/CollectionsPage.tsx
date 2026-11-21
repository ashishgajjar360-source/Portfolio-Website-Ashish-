import React, { useEffect } from "react";
import { HeaderNav } from "../components/HeaderNav";

export const CollectionsPage: React.FC = () => {
  useEffect(() => {
    document.title = "Collections — Ashish Gajjar";
  }, []);

  return (
    <>
      <style>{`
        .collections-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 2.5rem 2rem;
          min-height: 100vh;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }
        @media (max-width: 768px) {
          .collections-page {
            padding: 1.25rem 1rem;
            gap: 1.5rem;
          }
        }
      `}</style>
      <main className="collections-page">
        <HeaderNav currentLabel="Collections" currentHref="/collections" />
        <div>
          <h1
            style={{
              fontSize: "2.75rem",
              fontWeight: 700,
              margin: "0 0 1rem 0",
              letterSpacing: "-0.03em",
            }}
          >
            Collections
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#555555", lineHeight: 1.5 }}>
            Curated archives and design assets coming soon.
          </p>
        </div>
      </main>
    </>
  );
};
