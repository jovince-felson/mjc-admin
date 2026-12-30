import { useRef, useState } from "react";
import { api } from "../api";
import { useAdmin } from "../hooks";
import { shrinkImage } from "../shrinkImage";
import { Button } from "./ui";

/** Uploaded images come from this server; the design's own images live on the website. */
export const imageSrc = (value, siteUrl) => (value.startsWith("/images/") ? siteUrl + value : value);

export default function ImageField({ value, onChange, inputId }) {
  const { schema } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange((await api("/images", { method: "POST", body: await shrinkImage(file) })).url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      {value ? (
        <img src={imageSrc(value, schema.siteUrl)} alt="" className="h-24 w-40 rounded-xl border border-line bg-sand object-cover" />
      ) : (
        <div className="grid h-24 w-40 place-items-center rounded-xl border border-dashed border-line bg-sand text-xs text-muted">No image</div>
      )}
      <div className="flex flex-wrap gap-2">
        <input ref={inputRef} id={inputId} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="sr-only" tabIndex={-1} />
        <Button variant="secondary" disabled={busy} onClick={() => inputRef.current.click()}>
          {busy ? "Uploading…" : value ? "Replace" : "Upload"}
        </Button>
        {value && (
          <Button variant="danger" onClick={() => onChange("")}>
            Remove
          </Button>
        )}
        <p className="w-full text-xs text-muted">JPG, PNG or WebP. Big photos are made smaller by themselves.</p>
        {error && <p className="w-full text-sm text-fire">{error}</p>}
      </div>
    </div>
  );
}
