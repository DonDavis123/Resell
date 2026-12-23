import { useEffect, useRef, type ChangeEvent } from "react";
import { compressImage } from "../utils/imageHelpers";

const MAX = 5;
const button =
  "cursor-pointer rounded-lg border border-teal-700 p-3 text-center text-teal-700 focus-within:ring-2";

type Props = { files: File[]; onChange: (files: File[]) => void };

function Thumb({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file); // temporary link to show the photo
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url); // frees memory
  }, [file]);

  return (
    <img
      ref={ref}
      alt={file.name}
      className="aspect-square w-full rounded-lg object-cover"
    />
  );
}

export default function ImageUploader({ files, onChange }: Props) {
  async function addFiles(e: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []).slice(
      0,
      MAX - files.length,
    );
    e.target.value = ""; // lets you pick the same photo again

    try {
      const smaller = await Promise.all(
        picked.map((file) => compressImage(file)),
      );
      onChange([...files, ...smaller]);
    } catch {
      alert("Could not read one of the photos. Try a JPG or PNG.");
    }
  }

  return (
    <div className="space-y-2">
      <p>
        Photos ({files.length}/{MAX})
      </p>

      {files.length < MAX && (
        <div className="grid grid-cols-2 gap-2">
          <label className={button}>
            Take photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={addFiles}
              className="sr-only"
            />
          </label>
          <label className={button}>
            Choose from gallery
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={addFiles}
              className="sr-only"
            />
          </label>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {files.map((file, i) => (
          <div key={`${file.name}-${i}`} className="relative">
            <Thumb file={file} />
            <button
              type="button"
              aria-label={`Remove photo ${i + 1}`}
              onClick={() => onChange(files.filter((_, n) => n !== i))}
              className="absolute right-1 top-1 h-8 w-8 rounded-full bg-black/70 text-white"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
