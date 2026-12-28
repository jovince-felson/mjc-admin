import { useState } from "react";
import { api } from "../api";
import { inputClass } from "../components/Fields";
import { Button, Card, ErrorNote } from "../components/ui";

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
    <div className="grid min-h-screen place-items-center bg-navy-900 p-5">
      <Card className="w-full max-w-sm p-8">
        <img src="/logo.png" alt="" className="mx-auto size-20 object-contain" />
        <h1 className="mt-3 mb-6 text-center text-xl font-bold text-navy-900">FPVM Admin</h1>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="text-sm font-semibold text-navy-900">
            Email
            <input name="email" type="email" required autoComplete="username" autoFocus className={`${inputClass} mt-1.5 font-normal`} />
          </label>
          <label className="text-sm font-semibold text-navy-900">
            Password
            <input name="password" type="password" required autoComplete="current-password" className={`${inputClass} mt-1.5 font-normal`} />
          </label>
          {error && <ErrorNote error={error} />}
          <Button type="submit" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
