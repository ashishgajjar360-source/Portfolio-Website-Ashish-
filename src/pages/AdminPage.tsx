import React, { useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useData } from "../context/DataContext";
import { SpecificWorkItem } from "../data/specificWorkData";
import { PostItem } from "../data/postsData";
import { WorkFolderItem } from "../data/workFoldersData";
import "../styles/admin.css";

const SQL_SCHEMA_TEXT = `-- Copy & paste this in your Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'Print Media',
  category TEXT NOT NULL,
  image TEXT,
  is_hero BOOLEAN NOT NULL DEFAULT false,
  aspect TEXT NOT NULL DEFAULT '16/9',
  col INTEGER NOT NULL DEFAULT 1,
  description TEXT DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.work_folders (
  id TEXT PRIMARY KEY,
  media_type TEXT NOT NULL,
  name TEXT NOT NULL,
  intro JSONB NOT NULL DEFAULT '[]'::jsonb,
  tagline TEXT NOT NULL DEFAULT '',
  order_num INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image TEXT,
  aspect TEXT NOT NULL DEFAULT '3/4',
  col INTEGER NOT NULL DEFAULT 1,
  date TEXT DEFAULT '',
  description TEXT DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Allow public insert on projects" ON public.projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on projects" ON public.projects FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on projects" ON public.projects FOR DELETE USING (true);

CREATE POLICY "Allow public read on work_folders" ON public.work_folders FOR SELECT USING (true);
CREATE POLICY "Allow public insert on work_folders" ON public.work_folders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on work_folders" ON public.work_folders FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on work_folders" ON public.work_folders FOR DELETE USING (true);

CREATE POLICY "Allow public read on posts" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Allow public insert on posts" ON public.posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on posts" ON public.posts FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on posts" ON public.posts FOR DELETE USING (true);`;

export const AdminPage: React.FC = () => {
  const {
    projects,
    posts,
    printFolders,
    digitalFolders,
    supabaseConnected,
    supabaseUrl,
    supabaseKey,
    refreshData,
    updateSupabaseConfig,
    createProject,
    updateProject,
    deleteProject,
    createPost,
    updatePost,
    deletePost,
    createFolder,
    updateFolder,
    deleteFolder,
    seedDefaultDataToSupabase,
  } = useData();

  const [activeTab, setActiveTab] = useState<"projects" | "folders" | "posts" | "settings">("projects");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("All");

  // Supabase Settings state
  const [urlInput, setUrlInput] = useState(supabaseUrl);
  const [keyInput, setKeyInput] = useState(supabaseKey);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "warning" | "error"; text: string } | null>(null);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  // Modals state
  const [editingProject, setEditingProject] = useState<SpecificWorkItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [previewMarkdownProj, setPreviewMarkdownProj] = useState(false);

  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [previewMarkdownPost, setPreviewMarkdownPost] = useState(false);

  const [editingFolder, setEditingFolder] = useState<{
    mediaType: "Print Media" | "Digital Media";
    oldName?: string;
    folder: WorkFolderItem;
  } | null>(null);
  const [isNewFolder, setIsNewFolder] = useState(false);

  // Handlers for Supabase Settings
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    setStatusMessage(null);
    const result = await updateSupabaseConfig(urlInput, keyInput);
    setIsSavingConfig(false);
    if (result.success) {
      setStatusMessage({ type: "success", text: result.message });
    } else {
      setStatusMessage({ type: "warning", text: result.message });
    }
  };

  const handleSeed = async () => {
    if (!window.confirm("Seed default portfolio items and categories to your Supabase tables?")) return;
    setIsSeeding(true);
    const res = await seedDefaultDataToSupabase();
    setIsSeeding(false);
    setStatusMessage({ type: res.success ? "success" : "error", text: res.message });
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_TEXT);
    setSqlCopied(true);
    setTimeout(() => setSqlCopied(false), 2500);
  };

  // Projects Handlers
  const handleOpenNewProject = () => {
    setIsNewProject(true);
    setEditingProject({
      id: `proj-${Date.now()}`,
      slug: `proj-${Date.now()}`,
      title: "",
      mediaType: "Print Media",
      category: "Branding",
      image: "",
      isHero: false,
      aspect: "16/9",
      col: 1,
      description: "",
      content: "",
    });
  };

  const handleSaveProject = async () => {
    if (!editingProject || !editingProject.title.trim()) {
      alert("Please provide at least a project title.");
      return;
    }
    if (isNewProject) {
      await createProject(editingProject);
    } else {
      await updateProject(editingProject.id, editingProject);
    }
    setEditingProject(null);
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      await deleteProject(id);
    }
  };

  // Posts Handlers
  const handleOpenNewPost = () => {
    setIsNewPost(true);
    setEditingPost({
      id: `post-${Date.now()}`,
      slug: `post-${Date.now()}`,
      title: "",
      category: "Graphic",
      image: "",
      aspect: "3/4",
      col: 1,
      date: new Date().toISOString().split("T")[0],
      description: "",
      content: "",
    });
  };

  const handleSavePost = async () => {
    if (!editingPost || !editingPost.title.trim()) {
      alert("Please provide a post title.");
      return;
    }
    if (isNewPost) {
      await createPost(editingPost);
    } else {
      await updatePost(editingPost.id, editingPost);
    }
    setEditingPost(null);
  };

  const handleDeletePost = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      await deletePost(id);
    }
  };

  // Folder Handlers
  const handleOpenNewFolder = (mediaType: "Print Media" | "Digital Media") => {
    setIsNewFolder(true);
    setEditingFolder({
      mediaType,
      folder: {
        name: "",
        intro: ["First line,", "second line."],
        tagline: "",
      },
    });
  };

  const handleSaveFolder = async () => {
    if (!editingFolder || !editingFolder.folder.name.trim()) {
      alert("Folder name is required.");
      return;
    }
    if (isNewFolder) {
      await createFolder(editingFolder.mediaType, editingFolder.folder);
    } else if (editingFolder.oldName) {
      await updateFolder(editingFolder.mediaType, editingFolder.oldName, editingFolder.folder);
    }
    setEditingFolder(null);
  };

  const handleDeleteFolder = async (mediaType: "Print Media" | "Digital Media", name: string) => {
    if (window.confirm(`Delete folder "${name}" from ${mediaType}?`)) {
      await deleteFolder(mediaType, name);
    }
  };

  // Filtered Items
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "All" || p.mediaType === filterType;
    return matchesSearch && matchesFilter;
  });

  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "All" || p.category === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="admin-page">
      {/* Top Header */}
      <header className="admin-header">
        <div className="admin-header__brand">
          <span className="admin-header__logo">Ashish Gajjar Studio</span>
          <span
            className={`admin-header__badge ${
              supabaseConnected ? "badge--connected" : "badge--disconnected"
            }`}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: supabaseConnected ? "#22c55e" : "#eab308",
              }}
            />
            {supabaseConnected ? "Supabase Live" : "Local Storage (URL needed)"}
          </span>
        </div>

        <div className="admin-header__actions">
          <button className="admin-btn admin-btn--sm" onClick={() => refreshData()} title="Refresh Data">
            ↻ Refresh
          </button>
          <Link to="/" className="admin-btn admin-btn--primary admin-btn--sm">
            View Live Site ↗
          </Link>
        </div>
      </header>

      {/* Tabs */}
      <nav className="admin-nav">
        <button
          className={`admin-tab ${activeTab === "projects" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("projects");
            setFilterType("All");
          }}
        >
          Work Projects ({projects.length})
        </button>
        <button
          className={`admin-tab ${activeTab === "folders" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("folders");
            setFilterType("All");
          }}
        >
          Work Folders ({printFolders.length + digitalFolders.length})
        </button>
        <button
          className={`admin-tab ${activeTab === "posts" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("posts");
            setFilterType("All");
          }}
        >
          Posts ({posts.length})
        </button>
        <button
          className={`admin-tab ${activeTab === "settings" ? "active" : ""}`}
          onClick={() => setActiveTab("settings")}
        >
          Supabase Settings & SQL
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="admin-container">
        {/* Banner if not connected */}
        {!supabaseConnected && activeTab !== "settings" && (
          <div className="admin-banner admin-banner--warning">
            <div>
              <strong>Supabase Project URL needed:</strong> Your Supabase API Key is configured, but you need to connect your Supabase Project URL to sync edits to your cloud database.
            </div>
            <button
              className="admin-btn admin-btn--sm admin-btn--primary"
              onClick={() => setActiveTab("settings")}
            >
              Configure Supabase →
            </button>
          </div>
        )}

        {/* ================= TAB 1: WORK PROJECTS ================= */}
        {activeTab === "projects" && (
          <div>
            <div className="admin-toolbar">
              <div style={{ display: "flex", gap: "0.75rem", flex: 1 }}>
                <input
                  type="text"
                  className="admin-input admin-search"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="admin-select"
                  style={{ width: "auto" }}
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="All">All Media Types</option>
                  <option value="Print Media">Print Media</option>
                  <option value="Digital Media">Digital Media</option>
                </select>
              </div>

              <button className="admin-btn admin-btn--primary" onClick={handleOpenNewProject}>
                + Add Project
              </button>
            </div>

            <div className="admin-grid">
              {filteredProjects.map((p) => (
                <div key={p.id} className="admin-card">
                  <div className="admin-card__media">
                    {p.image ? (
                      <img src={p.image} alt={p.title} />
                    ) : (
                      <span className="admin-card__placeholder">No image specified</span>
                    )}
                    <div className="admin-card__badge-bar">
                      <span className="admin-pill">{p.mediaType}</span>
                      {p.isHero && <span className="admin-pill admin-pill--hero">★ Hero</span>}
                    </div>
                  </div>

                  <div className="admin-card__body">
                    <h3 className="admin-card__title">{p.title}</h3>
                    <div className="admin-card__meta">
                      <span>Category: {p.category}</span>
                      <span>•</span>
                      <span>Col: {p.col}</span>
                      <span>•</span>
                      <span>{p.aspect}</span>
                    </div>
                    <p className="admin-card__desc">
                      {p.description || "No short description."}
                    </p>

                    <div className="admin-card__footer">
                      <Link
                        to={`/specificwork/${encodeURIComponent(p.slug || p.id)}`}
                        target="_blank"
                        className="admin-btn admin-btn--sm"
                      >
                        Preview ↗
                      </Link>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          className="admin-btn admin-btn--sm"
                          onClick={() => {
                            setIsNewProject(false);
                            setEditingProject({ ...p });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          onClick={() => handleDeleteProject(p.id, p.title)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 2: WORK FOLDERS ================= */}
        {activeTab === "folders" && (
          <div>
            <div style={{ marginBottom: "2.5rem" }}>
              <div className="admin-toolbar">
                <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0 }}>
                  Vertical Axis: Print Media Folders
                </h2>
                <button
                  className="admin-btn admin-btn--sm admin-btn--primary"
                  onClick={() => handleOpenNewFolder("Print Media")}
                >
                  + Add Print Folder
                </button>
              </div>

              <div className="admin-grid">
                {printFolders.map((f) => (
                  <div key={f.name} className="admin-card" style={{ padding: "1.25rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.1rem" }}>{f.name}</h3>
                      <span className="admin-pill">Print Media</span>
                    </div>
                    <p style={{ color: "#a1a1aa", fontSize: "0.82rem", margin: "0 0 0.5rem" }}>
                      <em>"{f.tagline}"</em>
                    </p>
                    <div style={{ color: "#71717a", fontSize: "0.78rem", marginBottom: "1rem" }}>
                      {f.intro.join(" ")}
                    </div>
                    <div className="admin-card__footer" style={{ borderTop: "none", padding: 0 }}>
                      <button
                        className="admin-btn admin-btn--sm"
                        onClick={() => {
                          setIsNewFolder(false);
                          setEditingFolder({ mediaType: "Print Media", oldName: f.name, folder: { ...f } });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="admin-btn admin-btn--sm admin-btn--danger"
                        onClick={() => handleDeleteFolder("Print Media", f.name)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="admin-toolbar">
                <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0 }}>
                  Horizontal Axis: Digital Media Folders
                </h2>
                <button
                  className="admin-btn admin-btn--sm admin-btn--primary"
                  onClick={() => handleOpenNewFolder("Digital Media")}
                >
                  + Add Digital Folder
                </button>
              </div>

              <div className="admin-grid">
                {digitalFolders.map((f) => (
                  <div key={f.name} className="admin-card" style={{ padding: "1.25rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.1rem" }}>{f.name}</h3>
                      <span className="admin-pill">Digital Media</span>
                    </div>
                    <p style={{ color: "#a1a1aa", fontSize: "0.82rem", margin: "0 0 0.5rem" }}>
                      <em>"{f.tagline}"</em>
                    </p>
                    <div style={{ color: "#71717a", fontSize: "0.78rem", marginBottom: "1rem" }}>
                      {f.intro.join(" ")}
                    </div>
                    <div className="admin-card__footer" style={{ borderTop: "none", padding: 0 }}>
                      <button
                        className="admin-btn admin-btn--sm"
                        onClick={() => {
                          setIsNewFolder(false);
                          setEditingFolder({ mediaType: "Digital Media", oldName: f.name, folder: { ...f } });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="admin-btn admin-btn--sm admin-btn--danger"
                        onClick={() => handleDeleteFolder("Digital Media", f.name)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: POSTS ================= */}
        {activeTab === "posts" && (
          <div>
            <div className="admin-toolbar">
              <div style={{ display: "flex", gap: "0.75rem", flex: 1 }}>
                <input
                  type="text"
                  className="admin-input admin-search"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="admin-select"
                  style={{ width: "auto" }}
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Graphic">Graphic</option>
                  <option value="Typography">Typography</option>
                  <option value="Photography">Photography</option>
                  <option value="Sketching">Sketching</option>
                  <option value="Branding">Branding</option>
                  <option value="Packaging">Packaging</option>
                  <option value="Edits">Edits</option>
                </select>
              </div>

              <button className="admin-btn admin-btn--primary" onClick={handleOpenNewPost}>
                + Add Post
              </button>
            </div>

            <div className="admin-grid">
              {filteredPosts.map((post) => (
                <div key={post.id} className="admin-card">
                  <div className="admin-card__media">
                    {post.image ? (
                      <img src={post.image} alt={post.title} />
                    ) : (
                      <span className="admin-card__placeholder">No image specified</span>
                    )}
                    <div className="admin-card__badge-bar">
                      <span className="admin-pill">{post.category}</span>
                    </div>
                  </div>

                  <div className="admin-card__body">
                    <h3 className="admin-card__title">{post.title}</h3>
                    <div className="admin-card__meta">
                      <span>Date: {post.date || "N/A"}</span>
                      <span>•</span>
                      <span>Col: {post.col}</span>
                      <span>•</span>
                      <span>{post.aspect}</span>
                    </div>
                    <p className="admin-card__desc">
                      {post.description || "No short description."}
                    </p>

                    <div className="admin-card__footer">
                      <Link
                        to={`/posts/${encodeURIComponent(post.slug || post.id)}`}
                        target="_blank"
                        className="admin-btn admin-btn--sm"
                      >
                        Preview ↗
                      </Link>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          className="admin-btn admin-btn--sm"
                          onClick={() => {
                            setIsNewPost(false);
                            setEditingPost({ ...post });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          onClick={() => handleDeletePost(post.id, post.title)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: SUPABASE SETTINGS & SQL ================= */}
        {activeTab === "settings" && (
          <div style={{ maxWidth: 800 }}>
            <h2 style={{ fontSize: "1.3rem", fontWeight: 700, margin: "0 0 1rem" }}>
              Supabase Cloud Connection
            </h2>
            <p style={{ color: "#a1a1aa", fontSize: "0.85rem", lineHeight: 1.5, marginBottom: "1.5rem" }}>
              Your publishable API key is pre-configured. Enter your Supabase Project URL below (e.g. <code>https://your-project.supabase.co</code>) to link the cloud database.
            </p>

            {statusMessage && (
              <div
                className={`admin-banner ${
                  statusMessage.type === "success" ? "admin-banner--success" : "admin-banner--warning"
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <form onSubmit={handleSaveConfig} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2.5rem" }}>
              <div className="admin-form-group">
                <label className="admin-label">Supabase Project URL</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://xyzabcdefghijklmno.supabase.co"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Supabase Anon / Publishable Key</label>
                <input
                  type="text"
                  className="admin-input"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "0.8rem", marginTop: "0.5rem" }}>
                <button type="submit" className="admin-btn admin-btn--primary" disabled={isSavingConfig}>
                  {isSavingConfig ? "Verifying..." : "Save & Test Connection"}
                </button>
                {supabaseConnected && (
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={handleSeed}
                    disabled={isSeeding}
                  >
                    {isSeeding ? "Seeding..." : "Push Local Data to Supabase"}
                  </button>
                )}
              </div>
            </form>

            <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.1)", paddingTop: "2rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Supabase SQL Schema Script</h3>
                <button className="admin-btn admin-btn--sm" onClick={handleCopySql}>
                  {sqlCopied ? "✓ Copied!" : "Copy SQL"}
                </button>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.8rem", margin: "0 0 1rem" }}>
                Run this once in the Supabase SQL Editor to create tables (<code>projects</code>, <code>work_folders</code>, <code>posts</code>) and enable public policies.
              </p>
              <div className="admin-code-box">{SQL_SCHEMA_TEXT}</div>
            </div>
          </div>
        )}
      </main>

      {/* ================= EDIT PROJECT MODAL ================= */}
      {editingProject && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3 className="admin-modal__title">
                {isNewProject ? "Add New Work Project" : `Edit: ${editingProject.title}`}
              </h3>
              <button
                className="admin-btn admin-btn--sm"
                onClick={() => setEditingProject(null)}
              >
                ✕
              </button>
            </div>

            <div className="admin-modal__body">
              <div className="admin-form-group">
                <label className="admin-label">Title</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  placeholder="e.g. Modern Brand Identity"
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Media Type</label>
                  <select
                    className="admin-select"
                    value={editingProject.mediaType}
                    onChange={(e) => setEditingProject({ ...editingProject, mediaType: e.target.value })}
                  >
                    <option value="Print Media">Print Media</option>
                    <option value="Digital Media">Digital Media</option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Category</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editingProject.category}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    placeholder="e.g. Branding, UI Design..."
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Image URL / Path</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingProject.image || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                  placeholder="/Images/Design Parliament.png or https://..."
                />
                {editingProject.image && (
                  <div style={{ marginTop: "0.5rem", height: 100, width: "100%", overflow: "hidden", borderRadius: 6, background: "#000" }}>
                    <img
                      src={editingProject.image}
                      alt="Preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Layout Column</label>
                  <select
                    className="admin-select"
                    value={editingProject.col}
                    onChange={(e) => setEditingProject({ ...editingProject, col: Number(e.target.value) })}
                  >
                    <option value={1}>Column 1</option>
                    <option value={2}>Column 2</option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Aspect Ratio</label>
                  <select
                    className="admin-select"
                    value={editingProject.aspect}
                    onChange={(e) => setEditingProject({ ...editingProject, aspect: e.target.value })}
                  >
                    <option value="16/9">16/9 (Widescreen)</option>
                    <option value="4/5">4/5 (Portrait)</option>
                    <option value="3/4">3/4 (Standard)</option>
                    <option value="1/1">1/1 (Square)</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={editingProject.isHero}
                    onChange={(e) => setEditingProject({ ...editingProject, isHero: e.target.checked })}
                  />
                  <span>Featured Hero Project (Top showcase on Specific Work page)</span>
                </label>
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Short Description</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingProject.description || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  placeholder="Brief summary sentence..."
                />
              </div>

              <div className="admin-form-group">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label className="admin-label">Project Content (Markdown)</label>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    onClick={() => setPreviewMarkdownProj(!previewMarkdownProj)}
                  >
                    {previewMarkdownProj ? "Edit Raw" : "Preview Markdown"}
                  </button>
                </div>
                {previewMarkdownProj ? (
                  <div className="admin-code-box" style={{ minHeight: 160 }}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {editingProject.content || "*No content*"}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <textarea
                    rows={8}
                    className="admin-textarea"
                    value={editingProject.content}
                    onChange={(e) => setEditingProject({ ...editingProject, content: e.target.value })}
                    placeholder="# Project Title&#10;&#10;Detailed case study, design philosophy, materials used..."
                  />
                )}
              </div>
            </div>

            <div className="admin-modal__footer">
              <button className="admin-btn" onClick={() => setEditingProject(null)}>
                Cancel
              </button>
              <button className="admin-btn admin-btn--primary" onClick={handleSaveProject}>
                Save Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT POST MODAL ================= */}
      {editingPost && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3 className="admin-modal__title">
                {isNewPost ? "Add New Post" : `Edit Post: ${editingPost.title}`}
              </h3>
              <button className="admin-btn admin-btn--sm" onClick={() => setEditingPost(null)}>
                ✕
              </button>
            </div>

            <div className="admin-modal__body">
              <div className="admin-form-group">
                <label className="admin-label">Title</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingPost.title}
                  onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                  placeholder="e.g. Design & Exploration"
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Category</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editingPost.category}
                    onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                    placeholder="e.g. Graphic, Typography..."
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Publish Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={editingPost.date || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Image URL / Path</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingPost.image || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, image: e.target.value })}
                  placeholder="/123.jpg or https://..."
                />
                {editingPost.image && (
                  <div style={{ marginTop: "0.5rem", height: 100, width: "100%", overflow: "hidden", borderRadius: 6, background: "#000" }}>
                    <img
                      src={editingPost.image}
                      alt="Preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Masonry Column</label>
                  <select
                    className="admin-select"
                    value={editingPost.col}
                    onChange={(e) => setEditingPost({ ...editingPost, col: Number(e.target.value) })}
                  >
                    <option value={1}>Column 1</option>
                    <option value={2}>Column 2</option>
                    <option value={3}>Column 3</option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label className="admin-label">Aspect Ratio</label>
                  <select
                    className="admin-select"
                    value={editingPost.aspect}
                    onChange={(e) => setEditingPost({ ...editingPost, aspect: e.target.value })}
                  >
                    <option value="3/4">3/4 (Standard)</option>
                    <option value="1/1">1/1 (Square)</option>
                    <option value="4/5">4/5 (Tall)</option>
                    <option value="16/9">16/9 (Wide)</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Short Description</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingPost.description || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, description: e.target.value })}
                  placeholder="Summary text..."
                />
              </div>

              <div className="admin-form-group">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label className="admin-label">Post Body (Markdown)</label>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    onClick={() => setPreviewMarkdownPost(!previewMarkdownPost)}
                  >
                    {previewMarkdownPost ? "Edit Raw" : "Preview Markdown"}
                  </button>
                </div>
                {previewMarkdownPost ? (
                  <div className="admin-code-box" style={{ minHeight: 160 }}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {editingPost.content || "*No content*"}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <textarea
                    rows={8}
                    className="admin-textarea"
                    value={editingPost.content}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    placeholder="# Article Header&#10;&#10;Thoughts, research, concepts..."
                  />
                )}
              </div>
            </div>

            <div className="admin-modal__footer">
              <button className="admin-btn" onClick={() => setEditingPost(null)}>
                Cancel
              </button>
              <button className="admin-btn admin-btn--primary" onClick={handleSavePost}>
                Save Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT FOLDER MODAL ================= */}
      {editingFolder && (
        <div className="admin-modal-overlay">
          <div className="admin-modal" style={{ maxWidth: 500 }}>
            <div className="admin-modal__header">
              <h3 className="admin-modal__title">
                {isNewFolder ? `New ${editingFolder.mediaType} Folder` : `Edit ${editingFolder.mediaType} Folder`}
              </h3>
              <button className="admin-btn admin-btn--sm" onClick={() => setEditingFolder(null)}>
                ✕
              </button>
            </div>

            <div className="admin-modal__body">
              <div className="admin-form-group">
                <label className="admin-label">Folder Title</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingFolder.folder.name}
                  onChange={(e) =>
                    setEditingFolder({
                      ...editingFolder,
                      folder: { ...editingFolder.folder, name: e.target.value },
                    })
                  }
                  placeholder="e.g. Branding, UI Design..."
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Tagline</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingFolder.folder.tagline}
                  onChange={(e) =>
                    setEditingFolder({
                      ...editingFolder,
                      folder: { ...editingFolder.folder, tagline: e.target.value },
                    })
                  }
                  placeholder="e.g. Explore Print Branding"
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Intro Lines (comma or line separated)</label>
                <textarea
                  rows={4}
                  className="admin-textarea"
                  value={editingFolder.folder.intro.join("\n")}
                  onChange={(e) =>
                    setEditingFolder({
                      ...editingFolder,
                      folder: {
                        ...editingFolder.folder,
                        intro: e.target.value.split("\n").filter(Boolean),
                      },
                    })
                  }
                  placeholder="Print identity,&#10;brand guidelines,&#10;and paper crafts."
                />
              </div>
            </div>

            <div className="admin-modal__footer">
              <button className="admin-btn" onClick={() => setEditingFolder(null)}>
                Cancel
              </button>
              <button className="admin-btn admin-btn--primary" onClick={handleSaveFolder}>
                Save Folder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
