import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NewAd from "./pages/NewAd";
import UpdatePrompt from "./components/UpdatePrompt";
import PendingSync from "./components/PendingSync";
import { syncPendingAds } from "./lib/sync";
import MyAds from "./pages/MyAds";
import EditAd from "./pages/EditAd";
import Profile from "./pages/Profile";
import Favourites from "./pages/Favourites";
import ProductDetails from "./pages/ProductDetails";
import Chat from "./pages/Chat";
import Chats from "./pages/Chats";
import AdminReports from './pages/AdminReports'
import SellerProfile from './pages/SellerProfile'

export default function App() {
  // undefined = still checking, null = logged out
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    syncPendingAds(); // on app start, and again after logging in
    window.addEventListener("online", syncPendingAds); // on reconnect
    return () => window.removeEventListener("online", syncPendingAds);
  }, [session?.user.id]);

  if (session === undefined) return <p className="p-6">Loading…</p>;

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            session ? <Navigate to="/" replace /> : <Login key="login" />
          }
        />
        <Route
          path="/signup"
          element={
            session ? (
              <Navigate to="/" replace />
            ) : (
              <Login key="signup" isSignUp />
            )
          }
        />
        <Route
          path="/new"
          element={session ? <NewAd /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/my-ads"
          element={session ? <MyAds /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/my-ads/:id/edit"
          element={session ? <EditAd /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/profile"
          element={session ? <Profile /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/favourites"
          element={session ? <Favourites /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/ads/:id"
          element={
            session ? <ProductDetails /> : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/chat/:chatId"
          element={session ? <Chat /> : <Navigate to="/login" replace />}
        />

                <Route path="/chats" element={session ? <Chats /> : <Navigate to="/login" replace />} />

        <Route
          path="*"
          element={session ? <Home /> : <Navigate to="/login" replace />}
        />
        <Route path="/sellers/:id" element={<SellerProfile />} />
        <Route path="/admin" element={<AdminReports />} />
      </Routes>
      <UpdatePrompt />
      <PendingSync />
    </BrowserRouter>
  );
}
