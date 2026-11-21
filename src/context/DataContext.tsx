import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getSupabaseClient,
  getSupabaseCredentials,
  saveSupabaseCredentials,
  testSupabaseConnection,
} from "../lib/supabase";
import { specificWorkData, SpecificWorkItem } from "../data/specificWorkData";
import { postsData, PostItem } from "../data/postsData";
import {
  printMediaFolders,
  digitalMediaFolders,
  WorkFolderItem,
} from "../data/workFoldersData";

interface DataContextType {
  projects: SpecificWorkItem[];
  posts: PostItem[];
  printFolders: WorkFolderItem[];
  digitalFolders: WorkFolderItem[];
  isLoading: boolean;
  supabaseConnected: boolean;
  supabaseUrl: string;
  supabaseKey: string;
  refreshData: () => Promise<void>;
  updateSupabaseConfig: (url: string, key?: string) => Promise<{ success: boolean; message: string }>;
  
  // Project CRUD
  createProject: (project: SpecificWorkItem) => Promise<{ success: boolean; error?: string }>;
  updateProject: (id: string, updates: Partial<SpecificWorkItem>) => Promise<{ success: boolean; error?: string }>;
  deleteProject: (id: string) => Promise<{ success: boolean; error?: string }>;

  // Post CRUD
  createPost: (post: PostItem) => Promise<{ success: boolean; error?: string }>;
  updatePost: (id: string, updates: Partial<PostItem>) => Promise<{ success: boolean; error?: string }>;
  deletePost: (id: string) => Promise<{ success: boolean; error?: string }>;

  // Work Folder CRUD
  createFolder: (mediaType: "Print Media" | "Digital Media", folder: WorkFolderItem) => Promise<{ success: boolean; error?: string }>;
  updateFolder: (mediaType: "Print Media" | "Digital Media", oldName: string, folder: WorkFolderItem) => Promise<{ success: boolean; error?: string }>;
  deleteFolder: (mediaType: "Print Media" | "Digital Media", name: string) => Promise<{ success: boolean; error?: string }>;

  // Quick Seed
  seedDefaultDataToSupabase: () => Promise<{ success: boolean; message: string }>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const LS_PROJECTS_KEY = "ag_projects_data";
const LS_POSTS_KEY = "ag_posts_data";
const LS_PRINT_FOLDERS_KEY = "ag_print_folders";
const LS_DIGITAL_FOLDERS_KEY = "ag_digital_folders";

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const credentials = getSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(credentials.url);
  const [supabaseKey, setSupabaseKey] = useState(credentials.key);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize state with localStorage cached data or static fallback
  const [projects, setProjects] = useState<SpecificWorkItem[]>(() => {
    try {
      const cached = localStorage.getItem(LS_PROJECTS_KEY);
      return cached ? JSON.parse(cached) : specificWorkData;
    } catch {
      return specificWorkData;
    }
  });

  const [posts, setPosts] = useState<PostItem[]>(() => {
    try {
      const cached = localStorage.getItem(LS_POSTS_KEY);
      return cached ? JSON.parse(cached) : postsData;
    } catch {
      return postsData;
    }
  });

  const [printFolders, setPrintFolders] = useState<WorkFolderItem[]>(() => {
    try {
      const cached = localStorage.getItem(LS_PRINT_FOLDERS_KEY);
      return cached ? JSON.parse(cached) : printMediaFolders;
    } catch {
      return printMediaFolders;
    }
  });

  const [digitalFolders, setDigitalFolders] = useState<WorkFolderItem[]>(() => {
    try {
      const cached = localStorage.getItem(LS_DIGITAL_FOLDERS_KEY);
      return cached ? JSON.parse(cached) : digitalMediaFolders;
    } catch {
      return digitalMediaFolders;
    }
  });

  // Sync to LocalStorage
  const persistLocally = useCallback((
    newProjects?: SpecificWorkItem[],
    newPosts?: PostItem[],
    newPrint?: WorkFolderItem[],
    newDigital?: WorkFolderItem[]
  ) => {
    try {
      if (newProjects) localStorage.setItem(LS_PROJECTS_KEY, JSON.stringify(newProjects));
      if (newPosts) localStorage.setItem(LS_POSTS_KEY, JSON.stringify(newPosts));
      if (newPrint) localStorage.setItem(LS_PRINT_FOLDERS_KEY, JSON.stringify(newPrint));
      if (newDigital) localStorage.setItem(LS_DIGITAL_FOLDERS_KEY, JSON.stringify(newDigital));
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    const client = getSupabaseClient();

    if (!client) {
      setSupabaseConnected(false);
      setIsLoading(false);
      return;
    }

    try {
      // 1. Fetch Projects
      const { data: projData, error: projError } = await client
        .from("projects")
        .select("*")
        .order("created_at", { ascending: true });

      if (!projError && projData && projData.length > 0) {
        const mappedProjects: SpecificWorkItem[] = projData.map((row: any) => ({
          id: row.id,
          slug: row.slug || row.id,
          title: row.title,
          mediaType: row.media_type || "Print Media",
          category: row.category,
          image: row.image || undefined,
          isHero: Boolean(row.is_hero),
          aspect: row.aspect || "16/9",
          col: Number(row.col) || 1,
          description: row.description || "",
          content: row.content || "",
        }));
        setProjects(mappedProjects);
        persistLocally(mappedProjects);
        setSupabaseConnected(true);
      }

      // 2. Fetch Work Folders
      const { data: folderData, error: folderError } = await client
        .from("work_folders")
        .select("*")
        .order("order_num", { ascending: true });

      if (!folderError && folderData && folderData.length > 0) {
        const printItems: WorkFolderItem[] = folderData
          .filter((f: any) => f.media_type === "Print Media")
          .map((f: any) => ({
            name: f.name,
            intro: Array.isArray(f.intro) ? f.intro : typeof f.intro === "string" ? JSON.parse(f.intro) : [f.intro],
            tagline: f.tagline || "",
          }));

        const digitalItems: WorkFolderItem[] = folderData
          .filter((f: any) => f.media_type === "Digital Media")
          .map((f: any) => ({
            name: f.name,
            intro: Array.isArray(f.intro) ? f.intro : typeof f.intro === "string" ? JSON.parse(f.intro) : [f.intro],
            tagline: f.tagline || "",
          }));

        if (printItems.length > 0) {
          setPrintFolders(printItems);
          persistLocally(undefined, undefined, printItems);
        }
        if (digitalItems.length > 0) {
          setDigitalFolders(digitalItems);
          persistLocally(undefined, undefined, undefined, digitalItems);
        }
        setSupabaseConnected(true);
      }

      // 3. Fetch Posts
      const { data: postList, error: postError } = await client
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (!postError && postList && postList.length > 0) {
        const mappedPosts: PostItem[] = postList.map((row: any) => ({
          id: row.id,
          slug: row.slug || row.id,
          title: row.title,
          category: row.category,
          image: row.image || undefined,
          aspect: row.aspect || "3/4",
          col: Number(row.col) || 1,
          date: row.date || undefined,
          description: row.description || "",
          content: row.content || "",
        }));
        setPosts(mappedPosts);
        persistLocally(undefined, mappedPosts);
        setSupabaseConnected(true);
      }

      if (!projError || !folderError || !postError) {
        setSupabaseConnected(true);
      }
    } catch (err) {
      console.warn("Failed fetching from Supabase, keeping cached data:", err);
      setSupabaseConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [persistLocally]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Update Supabase configuration URL / Key
  const updateSupabaseConfig = async (url: string, key?: string) => {
    const trimmedUrl = url.trim();
    const finalKey = (key || supabaseKey).trim();
    const testResult = await testSupabaseConnection(trimmedUrl, finalKey);

    saveSupabaseCredentials(trimmedUrl, finalKey);
    setSupabaseUrl(trimmedUrl);
    setSupabaseKey(finalKey);

    if (testResult.success) {
      setSupabaseConnected(true);
      await refreshData();
    } else {
      setSupabaseConnected(false);
    }
    return testResult;
  };

  // Seed default items to Supabase
  const seedDefaultDataToSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) {
      return { success: false, message: "Supabase Project URL is not connected. Enter your URL first." };
    }

    try {
      // 1. Seed folders
      const allFolders = [
        ...printMediaFolders.map((f, i) => ({
          id: `print-${f.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
          media_type: "Print Media",
          name: f.name,
          intro: f.intro,
          tagline: f.tagline,
          order_num: i + 1,
        })),
        ...digitalMediaFolders.map((f, i) => ({
          id: `digital-${f.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
          media_type: "Digital Media",
          name: f.name,
          intro: f.intro,
          tagline: f.tagline,
          order_num: i + 1,
        })),
      ];

      for (const folder of allFolders) {
        await client.from("work_folders").upsert(folder);
      }

      // 2. Seed projects
      for (const p of specificWorkData) {
        await client.from("projects").upsert({
          id: p.id,
          slug: p.slug,
          title: p.title,
          media_type: p.mediaType,
          category: p.category,
          image: p.image || null,
          is_hero: p.isHero,
          aspect: p.aspect,
          col: p.col,
          description: p.description || "",
          content: p.content,
        });
      }

      // 3. Seed posts
      for (const post of postsData) {
        await client.from("posts").upsert({
          id: post.id,
          slug: post.slug,
          title: post.title,
          category: post.category,
          image: post.image || null,
          aspect: post.aspect,
          col: post.col,
          date: post.date || "",
          description: post.description || "",
          content: post.content,
        });
      }

      await refreshData();
      return { success: true, message: "Default data successfully seeded to Supabase!" };
    } catch (e: any) {
      return { success: false, message: e?.message || "Failed seeding data." };
    }
  };

  // --- Projects CRUD ---
  const createProject = async (project: SpecificWorkItem) => {
    const updated = [project, ...projects];
    setProjects(updated);
    persistLocally(updated);

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from("projects").insert({
        id: project.id,
        slug: project.slug,
        title: project.title,
        media_type: project.mediaType,
        category: project.category,
        image: project.image || null,
        is_hero: project.isHero,
        aspect: project.aspect,
        col: project.col,
        description: project.description || "",
        content: project.content,
      });
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  };

  const updateProject = async (id: string, updates: Partial<SpecificWorkItem>) => {
    const updated = projects.map((p) => (p.id === id ? { ...p, ...updates } : p));
    setProjects(updated);
    persistLocally(updated);

    const client = getSupabaseClient();
    if (client) {
      const dbUpdates: any = {};
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.slug !== undefined) dbUpdates.slug = updates.slug;
      if (updates.mediaType !== undefined) dbUpdates.media_type = updates.mediaType;
      if (updates.category !== undefined) dbUpdates.category = updates.category;
      if (updates.image !== undefined) dbUpdates.image = updates.image;
      if (updates.isHero !== undefined) dbUpdates.is_hero = updates.isHero;
      if (updates.aspect !== undefined) dbUpdates.aspect = updates.aspect;
      if (updates.col !== undefined) dbUpdates.col = updates.col;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.content !== undefined) dbUpdates.content = updates.content;

      const { error } = await client.from("projects").update(dbUpdates).eq("id", id);
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  };

  const deleteProject = async (id: string) => {
    const updated = projects.filter((p) => p.id !== id);
    setProjects(updated);
    persistLocally(updated);

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from("projects").delete().eq("id", id);
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  };

  // --- Posts CRUD ---
  const createPost = async (post: PostItem) => {
    const updated = [post, ...posts];
    setPosts(updated);
    persistLocally(undefined, updated);

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from("posts").insert({
        id: post.id,
        slug: post.slug,
        title: post.title,
        category: post.category,
        image: post.image || null,
        aspect: post.aspect,
        col: post.col,
        date: post.date || "",
        description: post.description || "",
        content: post.content,
      });
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  };

  const updatePost = async (id: string, updates: Partial<PostItem>) => {
    const updated = posts.map((p) => (p.id === id ? { ...p, ...updates } : p));
    setPosts(updated);
    persistLocally(undefined, updated);

    const client = getSupabaseClient();
    if (client) {
      const dbUpdates: any = {};
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.slug !== undefined) dbUpdates.slug = updates.slug;
      if (updates.category !== undefined) dbUpdates.category = updates.category;
      if (updates.image !== undefined) dbUpdates.image = updates.image;
      if (updates.aspect !== undefined) dbUpdates.aspect = updates.aspect;
      if (updates.col !== undefined) dbUpdates.col = updates.col;
      if (updates.date !== undefined) dbUpdates.date = updates.date;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.content !== undefined) dbUpdates.content = updates.content;

      const { error } = await client.from("posts").update(dbUpdates).eq("id", id);
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  };

  const deletePost = async (id: string) => {
    const updated = posts.filter((p) => p.id !== id);
    setPosts(updated);
    persistLocally(undefined, updated);

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from("posts").delete().eq("id", id);
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  };

  // --- Work Folders CRUD ---
  const createFolder = async (mediaType: "Print Media" | "Digital Media", folder: WorkFolderItem) => {
    if (mediaType === "Print Media") {
      const updated = [...printFolders, folder];
      setPrintFolders(updated);
      persistLocally(undefined, undefined, updated);
    } else {
      const updated = [...digitalFolders, folder];
      setDigitalFolders(updated);
      persistLocally(undefined, undefined, undefined, updated);
    }

    const client = getSupabaseClient();
    if (client) {
      const id = `${mediaType.startsWith("Print") ? "print" : "digital"}-${folder.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now()}`;
      await client.from("work_folders").insert({
        id,
        media_type: mediaType,
        name: folder.name,
        intro: folder.intro,
        tagline: folder.tagline,
        order_num: 99,
      });
    }
    return { success: true };
  };

  const updateFolder = async (mediaType: "Print Media" | "Digital Media", oldName: string, folder: WorkFolderItem) => {
    if (mediaType === "Print Media") {
      const updated = printFolders.map((f) => (f.name === oldName ? folder : f));
      setPrintFolders(updated);
      persistLocally(undefined, undefined, updated);
    } else {
      const updated = digitalFolders.map((f) => (f.name === oldName ? folder : f));
      setDigitalFolders(updated);
      persistLocally(undefined, undefined, undefined, updated);
    }

    const client = getSupabaseClient();
    if (client) {
      await client
        .from("work_folders")
        .update({
          name: folder.name,
          intro: folder.intro,
          tagline: folder.tagline,
        })
        .match({ media_type: mediaType, name: oldName });
    }
    return { success: true };
  };

  const deleteFolder = async (mediaType: "Print Media" | "Digital Media", name: string) => {
    if (mediaType === "Print Media") {
      const updated = printFolders.filter((f) => f.name !== name);
      setPrintFolders(updated);
      persistLocally(undefined, undefined, updated);
    } else {
      const updated = digitalFolders.filter((f) => f.name !== name);
      setDigitalFolders(updated);
      persistLocally(undefined, undefined, undefined, updated);
    }

    const client = getSupabaseClient();
    if (client) {
      await client
        .from("work_folders")
        .delete()
        .match({ media_type: mediaType, name });
    }
    return { success: true };
  };

  return (
    <DataContext.Provider
      value={{
        projects,
        posts,
        printFolders,
        digitalFolders,
        isLoading,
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
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
