import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { HeaderNav } from "../components/HeaderNav";
import { useData } from "../context/DataContext";
import { PostItem } from "../data/postsData";
import "../styles/posts-details.css";

interface PostDetailPageProps {
  defaultPost?: PostItem;
}

export const PostDetailPage: React.FC<PostDetailPageProps> = ({ defaultPost }) => {
  const { posts } = useData();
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
    posts[0];

  useEffect(() => {
    if (post) {
      document.title = `${post.title} — Ashish Gajjar`;
    }
  }, [post]);

  if (!post) {
    return (
      <main className="posts-detail-page">
        <HeaderNav currentLabel="Posts" currentHref="/posts" />
        <div className="posts-detail-wrapper">
          <p>Post not found. <Link to="/posts">Back to posts</Link></p>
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

              <div className="post-detail-body">
                {post.content ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {post.content}
                  </ReactMarkdown>
                ) : (
                  <p>{post.description || "No description available."}</p>
                )}
              </div>
            </div>

            {/* Signature */}
            <div className="post-detail-signature">- Ashish Gajjar</div>
          </div>
        </article>
      </div>
    </main>
  );
};
