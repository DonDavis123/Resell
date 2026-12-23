import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { supabase } from "../lib/supabase";
import { saveEdit } from "../lib/sync";
import { areas } from '../data/areas'
import { AVAILABLE, db, type AdChanges } from "../db";


const field = "mt-1 w-full rounded-lg border border-gray-300 p-3";

export default function EditAd() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [ad, setAd] = useState<AdChanges>();
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    async function load() {
      const pending = await db.pendingEdits.get(id);
      const { data, error } = await supabase
        .from("ads")
        .select("title, price, location, description,status")
        .eq("id", id)
        .single();
      if (error)
        return setMessage("Could not load this ad. Check your connection.");
      setAd({ ...data, ...pending?.changes }); // unsent edits win
    }
    load();
  }, [id]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    await saveEdit(id, {
      title: String(data.get("title")),
      price: Number(data.get("price")),
      location: String(data.get("location")),
      description: String(data.get("description")),
      status: data.get("sold") ? "sold" : AVAILABLE,
    });
    navigate("/my-ads");
  }

    if (!ad) return <div className="p-4"><Link to="/profile" className="text-teal-700">← Back</Link><p>{message}</p></div>

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 p-4">
              <Link to="/profile" className="text-teal-700">← Back</Link>
      <h1 className="text-2xl font-bold">Edit ad</h1>
      <label className="block">
        Title
        <input
          name="title"
          required
          maxLength={80}
          defaultValue={ad.title}
          className={field}
        />
      </label>
      <label className="block">
        Price (₹)
        <input
          name="price"
          type="number"
          min="1"
          step="any"
          required
          defaultValue={ad.price}
          className={field}
        />
      </label>
            <label className="block">Location area
        <select name="location" required className={field}
          defaultValue={ad.location && ad.location in areas ? ad.location : ''}>
          <option value="" disabled>Choose one</option>
          {Object.keys(areas).map((a) => <option key={a}>{a}</option>)}
        </select>
      </label>
      <label className="block">
        Description
        <textarea
          name="description"
          rows={4}
          defaultValue={ad.description}
          className={field}
        />
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="sold"
          defaultChecked={ad.status === "sold"}
        />
        Sold
      </label>
      <button
        type="submit"
        className="w-full rounded-lg bg-teal-700 p-3 font-semibold text-white"
      >
        Save changes
      </button>
    </form>
  );
}
