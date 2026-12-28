import { useState } from "react";
import { useAdmin } from "../hooks";
import Fields from "./Fields";
import { Button, Card, ErrorNote } from "./ui";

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
    <form onSubmit={onSubmit} noValidate>
      <Card className="flex flex-col gap-5 p-5 sm:p-7">
        <Fields fields={fields} values={values} errors={error?.fields} onChange={setValues} />
      </Card>
      {error && (
        <div className="mt-4">
          <ErrorNote error={error} />
        </div>
      )}
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-3 bg-paper/95 py-4">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
        {children}
      </div>
    </form>
  );
}
