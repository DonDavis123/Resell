import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { db } from "../db";
import { disablePush } from "../lib/push";
import NotificationToggle from "../components/NotificationToggle";
import MyRating from '../components/MyRating'

const button = "block w-full rounded-lg border border-gray-300 p-3 text-center";
const mb = (bytes = 0) => (bytes / 1024 / 1024).toFixed(1) + " MB";

export default function Profile() {
  const [user, setUser] = useState<User>();
  const [fullName, setFullName] = useState<string>();
  const [usage, setUsage] = useState("Not available on this browser");
  const [persisted, setPersisted] = useState<boolean>();

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsAdmin(data.session?.user.app_metadata.role === "admin");
    });
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user;
      setUser(u);
      if (!u) return;
      setFullName(u.user_metadata.full_name ?? u.user_metadata.name); // instant, works offline
      const { data: row } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", u.id)
        .maybeSingle();
      if (row?.full_name) setFullName(row.full_name); // the saved name wins
    });
    // not every browser has these, so check first
    navigator.storage
      ?.estimate?.()
      .then((e) => setUsage(`${mb(e.usage)} of ${mb(e.quota)}`));
    navigator.storage?.persisted?.().then(setPersisted);
  }, []);

  async function protectStorage() {
    const granted = await navigator.storage.persist();
    setPersisted(granted);
    if (!granted)
      alert("The browser did not allow it yet. Installing the app may help.");
  }

  async function logOut() {
    const waiting =
      (await db.pendingAds.count()) + (await db.pendingEdits.count());
    if (waiting > 0)
      return alert("Some changes are still waiting to sync. Go online first.");
    await disablePush();
    await supabase.auth.signOut({ scope: "local" }); // also works offline
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <Link to="/" className="text-teal-700">
        ← Back
      </Link>
      <h1 className="text-2xl font-bold">Profile</h1>

      <section className="rounded-lg border border-gray-300 p-3">
        <p className="font-semibold">{fullName ?? "ReSell user"}</p>
        <p>{user?.email}</p>
        <p>{user?.user_metadata.phone}</p>
        <MyRating />
      </section>

      <Link to="/my-ads" className={button}>
        My Ads
      </Link>

      {isAdmin && (
        <Link
          to="/admin"
          className="block rounded-lg border border-slate-300 p-3 font-semibold"
        >
          Reported ads (Admin)
        </Link>
      )}
      <Link to="/chats" className={button}>
        My Chats
      </Link>
      <Link to="/favourites" className={button}>
        Favourites
      </Link>
      <Link to="/new" className={button}>
        Sell an item
      </Link>

      <section className="rounded-lg border border-gray-300 p-3">
        <h2 className="font-semibold">Storage</h2>
        <p>Used: {usage}</p>
        {persisted === true && <p>Your saved data is protected.</p>}
        {persisted === false && (
          <button
            type="button"
            onClick={protectStorage}
            className="mt-2 text-teal-700"
          >
            Protect saved data
          </button>
        )}
      </section>

      <NotificationToggle />
      <button type="button" onClick={logOut} className={button}>
        Log out
      </button>
    </main>
  );
}
