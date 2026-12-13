import React, { useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { DetailBody } from "../components/DetailBody";
import { HeaderNav } from "../components/HeaderNav";
import { useData } from "../context/DataContext";
import "../styles/posts-details.css";

export const SpecificWorkDetailPage: React.FC = () => {
  const { projects, isLoading } = useData();
  const galleryUrl = "/specificwork" + useLocation().search;
  const params = useParams();
  const rawSlug = params["*"] || params.slug || "";
  let decodedSlug = "";
  try {
    decodedSlug = decodeURIComponent(rawSlug);
  } catch {
    decodedSlug = rawSlug;
  }

  const project =
    projects.find(
      (p) =>
        p.slug === rawSlug ||
        p.id === rawSlug ||
        (decodedSlug && (p.slug === decodedSlug || p.id === decodedSlug))
    );

  useEffect(() => {
    if (project) {
      document.title = `${project.title} — Ashish Gajjar`;
    } else {
      document.title = isLoading ? "Loading…" : "Project not found — Ashish Gajjar";
    }
  }, [project, isLoading]);

  if (!project) {
    return (
      <main className="posts-detail-page">
        <HeaderNav currentLabel="Work" currentHref={galleryUrl} />
        <div className="posts-detail-wrapper">
          <p>
            {isLoading ? "Loading…" : <>Project not found. <Link to={galleryUrl}>Back to work</Link></>}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="posts-detail-page">
      <HeaderNav currentLabel="Work" currentHref={galleryUrl} />

      {/* Main Detail Wrapper */}
      <div className="posts-detail-wrapper">
        <article className="post-detail-card">
          {/* Left Column: Image or Visual */}
          <div className="post-detail-visual">
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="post-detail-image"
              />
            ) : (
              <div className="visual-placeholder">
                <span className="visual-placeholder__text">
                  {project.category}
                </span>
                <span className="visual-placeholder__subtext">
                  {project.title}
                </span>
              </div>
            )}
          </div>

          {/* Right Column: Content */}
          <div className="post-detail-content">
            <div>
              <h1 className="post-detail-title">{project.title}</h1>

              <DetailBody {...project} />
            </div>

            {/* Signature */}
            <div className="post-detail-signature">- Ashish Gajjar</div>
          </div>
        </article>
      </div>
    </main>
  );
};
