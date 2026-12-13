import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { DetailBody } from "../components/DetailBody";
import { HeaderNav } from "../components/HeaderNav";
import { useData } from "../context/DataContext";
import { PostItem } from "../data/postsData";
import "../styles/posts-details.css";

interface PostDetailPageProps {
  defaultPost?: PostItem;
}

export const PostDetailPage: React.FC<PostDetailPageProps> = ({ defaultPost }) => {
  const { posts, isLoading } = useData();
  const params = useParams();
  const rawSlug = params["*"] || params.slug || "";
  let decodedSlug = "";
  try {
    decodedSlug = decodeURIComponent(rawSlug);
  } catch {
    decodedSlug = rawSlug;
  }

  const post =
    defaultPost ||
    posts.find(
      (p) =>
        p.slug === rawSlug ||
        p.id === rawSlug ||
        (decodedSlug && (p.slug === decodedSlug || p.id === decodedSlug))
    ) ||
    (!rawSlug ? posts[0] : undefined);

  useEffect(() => {
    if (post) {
      document.title = `${post.title} — Ashish Gajjar`;
    } else {
      document.title = isLoading ? "Loading…" : "Post not found — Ashish Gajjar";
    }
  }, [post, isLoading]);

  if (!post) {
    return (
      <main className="posts-detail-page">
        <HeaderNav currentLabel="Posts" currentHref="/posts" />
        <div className="posts-detail-wrapper">
          <p>{isLoading ? "Loading…" : <>Post not found. <Link to="/posts">Back to posts</Link></>}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="posts-detail-page">
      <HeaderNav currentLabel="Posts" currentHref="/posts" />

      {/* Main Detail Wrapper */}
      <div className="posts-detail-wrapper">
        <article className="post-detail-card">
          {/* Left Column: Image or Placeholder Visual */}
          <div className="post-detail-visual">
            {post.image ? (
              <img src={post.image} alt={post.title} className="post-detail-image" />
            ) : (
              <div className="visual-placeholder">
                <span className="visual-placeholder__text">{post.category}</span>
                <span className="visual-placeholder__subtext">{post.title}</span>
              </div>
            )}
          </div>

          {/* Right Column: Content */}
          <div className="post-detail-content">
            <div>
              <h1 className="post-detail-title">{post.title}</h1>

              <DetailBody {...post} />
            </div>

            {/* Signature */}
            <div className="post-detail-signature">- Ashish Gajjar</div>
          </div>
        </article>
      </div>
    </main>
  );
};
