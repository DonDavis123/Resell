import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import { syncPendingAds } from "./lib/sync";
import UpdatePrompt from "./components/UpdatePrompt";
import PendingSync from "./components/PendingSync";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NewAd from "./pages/NewAd";
import MyAds from "./pages/MyAds";
import EditAd from "./pages/EditAd";
import Profile from "./pages/Profile";
import Favourites from "./pages/Favourites";
import ProductDetails from "./pages/ProductDetails";
import Chat from "./pages/Chat";
import Chats from "./pages/Chats";
import AdminReports from "./pages/AdminReports";
import SellerProfile from "./pages/SellerProfile";

export default function App() {
  // undefined = still checking, null = logged out
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    syncPendingAds(); // on app start, and again after logging in
    window.addEventListener("online", syncPendingAds); // on reconnect
    return () => window.removeEventListener("online", syncPendingAds);
  }, [session?.user.id]);

  if (session === undefined) return <p className="p-6">Loading…</p>;

  // pages that need a logged-in user
  const privately = (page: ReactNode) => (session ? page : <Navigate to="/login" replace />);
  const home = <Navigate to="/" replace />;

  return (
    <BrowserRouter>
      <Routes>
        {/* open to everyone */}
        <Route path="/ads/:id" element={<ProductDetails />} />
        <Route path="/sellers/:id" element={<SellerProfile />} />
        <Route path="/login" element={session ? home : <Login key="login" />} />
        <Route path="/signup" element={session ? home : <Login key="signup" isSignUp />} />

        {/* logged-in only */}
        <Route path="/new" element={privately(<NewAd />)} />
        <Route path="/my-ads" element={privately(<MyAds />)} />
        <Route path="/my-ads/:id/edit" element={privately(<EditAd />)} />
        <Route path="/profile" element={privately(<Profile />)} />
        <Route path="/favourites" element={privately(<Favourites />)} />
        <Route path="/chats" element={privately(<Chats />)} />
        <Route path="/chat/:chatId" element={privately(<Chat />)} />
        <Route path="/admin" element={privately(<AdminReports />)} />

        <Route path="*" element={session ? <Home /> : <Landing />} />
      </Routes>
      <UpdatePrompt />
      {session && <PendingSync />}
    </BrowserRouter>
  );
}