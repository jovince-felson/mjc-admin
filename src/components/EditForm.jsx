import { useState } from "react";
import { useAdmin } from "../hooks";
import Fields from "./Fields";
import { Button, ErrorNote } from "./ui";

/** Form for one entry. `save(values)` may throw an ApiError with messages per field. */
export default function EditForm({ fields, initial, save, children }) {
  const { notify } = useAdmin();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await save(values);
    } catch (err) {
      setError(err);
      notify(err.message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="card px-5 pt-6 sm:px-7">
      <div className="flex flex-col gap-5">
        <Fields fields={fields} values={values} errors={error?.fields} onChange={setValues} beside />
      </div>
      {error && (
        <div className="mt-4">
          <ErrorNote error={error} />
        </div>
      )}
      <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex flex-wrap items-center gap-3 rounded-b-2xl border-t border-rule bg-white px-5 py-4 sm:-mx-7 sm:px-7">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
        {children}
      </div>
    </form>
  );
}
