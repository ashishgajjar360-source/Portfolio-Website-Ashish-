import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { DataProvider } from "./context/DataContext";
import { HomePage } from "./pages/HomePage";
import { WorkPage } from "./pages/WorkPage";
import { PostsPage } from "./pages/PostsPage";
import { PostDetailPage } from "./pages/PostDetailPage";
import { SpecificWorkPage } from "./pages/SpecificWorkPage";
import { SpecificWorkDetailPage } from "./pages/SpecificWorkDetailPage";
import { CollectionsPage } from "./pages/CollectionsPage";
import { AdminPage } from "./pages/AdminPage";
import "./styles/global.css";

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export const App: React.FC = () => {
  return (
    <DataProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/posts" element={<PostsPage />} />
          <Route path="/posts-details" element={<PostDetailPage />} />
          <Route path="/posts/*" element={<PostDetailPage />} />
          <Route path="/specificwork" element={<SpecificWorkPage />} />
          <Route path="/specificwork/*" element={<SpecificWorkDetailPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </DataProvider>
  );
};

export default App;
