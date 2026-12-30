import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import EditPhotos from "../components/EditPhotos";
import LocationPicker, { type Place } from "../components/LocationPicker";
import { supabase } from "../lib/supabase";
import { saveEdit } from "../lib/sync";
import { AVAILABLE, db, type AdChanges } from "../db";
import { checkAd } from '../utils/validateAd'

const field = "mt-1 w-full rounded-lg border border-gray-300 p-3";

export default function EditAd() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [ad, setAd] = useState<AdChanges>();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [place, setPlace] = useState<Place>({ name: "", latitude: null, longitude: null });
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    async function load() {
      const pending = await db.pendingEdits.get(id);
      const [{ data, error }, list] = await Promise.all([
        supabase
          .from("ads")
          .select("title, price, location, latitude, longitude, description, status, category_id")
          .eq("id", id)
          .single(),
        supabase.from("categories").select("id, name").order("name"),
      ]);
      if (error || list.error)
        return setMessage("Could not load this ad. Check your connection.");
      const merged: AdChanges = { ...data, ...pending?.changes }; // unsent edits win
      setCategories(list.data);
      setAd(merged);
      setPlace({
        name: merged.location ?? "",
        latitude: merged.latitude ?? null,
        longitude: merged.longitude ?? null,
      });
    }
    load();
  }, [id]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const problem = checkAd(data, place.name)
    if (problem) return alert(problem)
    await saveEdit(id, {
      title: String(data.get('title')).trim(),
      price: Number(data.get("price")),
      category_id: String(data.get("category")),
      location: place.name.trim(),
      latitude: place.latitude,
      longitude: place.longitude,
      description: String(data.get('description')).trim(),
      status: data.get("sold") ? "sold" : AVAILABLE,
    });
    navigate("/my-ads");
  }

  // keep this: nothing below runs until the ad has loaded
  if (!ad)
    return (
      <div className="p-4">
        <Link to="/profile" className="text-teal-700">← Back</Link>
        <p>{message}</p>
      </div>
    );

  return (
    <>
      <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 p-4">
        <Link to="/profile" className="text-teal-700">← Back</Link>
        <h1 className="text-2xl font-bold">Edit ad</h1>
        <label className="block">
          Title
          <input name="title" required maxLength={80} defaultValue={ad.title} className={field} />
        </label>
        <label className="block">
          Price (₹)
          <input name="price" type="number" min="1" step="any" required defaultValue={ad.price} className={field} max={10000000}/>
        </label>
        <label className="block">
          Category
          <select name="category" required defaultValue={ad.category_id ?? ""} className={field}>
            <option value="" disabled>Choose one</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <div>
          <p className="mb-1">Location</p>
          <LocationPicker value={place} onChange={setPlace} />
        </div>
        <label className="block">
          Description
          <textarea name="description" rows={4} defaultValue={ad.description} className={field} maxLength={1000} />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="sold" defaultChecked={ad.status === "sold"} />
          Sold
        </label>
        <button type="submit" className="w-full rounded-lg bg-teal-700 p-3 font-semibold text-white">
          Save changes
        </button>
      </form>
      <EditPhotos adId={id} />
    </>
  );
}