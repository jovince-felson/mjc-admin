import { useState } from "react";
import { api } from "../api";
import { inputClass } from "../components/Fields";
import { Button, ErrorNote, PageHeader } from "../components/ui";
import { useAdmin } from "../hooks";

export default function AccountPage({ email }) {
  const { notify } = useAdmin();
  const [error, setError] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    try {
      await api("/password", { method: "POST", body: Object.fromEntries(new FormData(form)) });
      form.reset();
      notify("Password changed. Other devices are logged out.");
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <PageHeader title="Change password" help={email} />
      <form onSubmit={onSubmit} className="card flex max-w-md flex-col gap-4 p-6">
        <label className="font-medium">
          Current password
          <input name="current" type="password" required autoComplete="current-password" className={`${inputClass} mt-1 font-normal`} />
        </label>
        <label className="font-medium">
          New password (at least 10 characters)
          <input name="next" type="password" required minLength={10} autoComplete="new-password" className={`${inputClass} mt-1 font-normal`} />
        </label>
        {error && <ErrorNote error={error} />}
        <Button type="submit" className="self-start">
          Change password
        </Button>
      </form>
    </>
  );
}
