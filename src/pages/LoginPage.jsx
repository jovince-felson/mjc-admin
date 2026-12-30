import { useState } from "react";
import { api } from "../api";
import { inputClass } from "../components/Fields";
import { Button, ErrorNote } from "../components/ui";

export default function LoginPage({ onLogin }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { email } = await api("/login", { method: "POST", body: Object.fromEntries(new FormData(e.currentTarget)) });
      onLogin(email);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-brand lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="px-6 py-8 text-white sm:px-12 lg:self-center lg:py-12">
        <span className="grid size-20 place-items-center rounded-full bg-white lg:size-28">
          <img src="/logo.png" alt="" className="size-15 object-contain lg:size-21" />
        </span>
        <h1 className="mt-5 text-3xl leading-[1.25] font-semibold xl:text-5xl xl:leading-[1.2]">
          <span className="block">அக்கினி ஜெப</span> தரிசன ஊழியங்கள்
        </h1>
        <p className="mt-3 text-white/80">Fire Prayer Vision Ministries, Pudukkottai</p>
      </div>
      <div className="rounded-t-[2rem] bg-page px-6 py-10 sm:px-12 lg:grid lg:place-items-center lg:rounded-l-[2rem] lg:rounded-tr-none">
        <form onSubmit={onSubmit} className="flex w-full max-w-sm flex-col gap-4">
          <div className="mb-2">
            <h2 className="text-2xl font-semibold">Log in</h2>
            <p className="mt-1 text-muted">Edit the church website and read prayer requests.</p>
          </div>
          <label className="font-medium">
            Email
            <input name="email" type="email" required autoComplete="username" autoFocus className={`${inputClass} mt-1 font-normal`} />
          </label>
          <label className="font-medium">
            Password
            <input name="password" type="password" required autoComplete="current-password" className={`${inputClass} mt-1 font-normal`} />
          </label>
          {error && <ErrorNote error={error} />}
          <Button type="submit" disabled={busy} className="mt-1 min-h-11">
            {busy ? "Logging in…" : "Log in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
