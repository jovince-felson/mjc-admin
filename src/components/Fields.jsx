import { useId, useState } from "react";
import { useAdmin, useApi } from "../hooks";
import ImageField from "./ImageField";
import { Button, ErrorNote, MoveButton } from "./ui";

export const inputClass = "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-[15px] focus:border-fire focus:bg-white aria-invalid:border-fire";

/** Starting values for a new entry. */
export const emptyValues = (fields) =>
  Object.fromEntries(fields.map((f) => [f.name, f.type === "list" ? [] : f.type === "boolean" ? false : (f.default ?? "")]));

/** Every field of a definition from the API (see mjc-api/src/collections.js). */
export default function Fields({ fields, values, errors = {}, onChange }) {
  return fields
    .filter((f) => !f.showIf || f.showIf.in.includes(values[f.showIf.field]))
    .map((field) => (
      <div key={field.name} className="contents">
        {field.section && <h2 className="mt-4 border-b border-line pb-2 text-lg font-bold text-navy-900 first:mt-0">{field.section}</h2>}
        <Field field={field} value={values[field.name]} error={errors[field.name]} rowErrors={field.type === "list" ? errorsIn(errors, field.name) : undefined} onChange={(value) => onChange({ ...values, [field.name]: value })} />
      </div>
    ));
}

/** Errors below one name: errorsIn({ "times.2.t": "…" }, "times") gives { "2.t": "…" }. */
const errorsIn = (errors, name) =>
  Object.fromEntries(Object.entries(errors).filter(([key]) => key.startsWith(`${name}.`)).map(([key, message]) => [key.slice(name.length + 1), message]));

function Field({ field, value, error, rowErrors, onChange }) {
  const id = useId();
  const note = (error || field.help) && (
    <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "font-medium text-fire" : "text-muted"}`}>
      {error || field.help}
    </p>
  );

  if (field.type === "boolean") {
    return (
      <div>
        <label className="flex items-center gap-2.5 font-semibold text-navy-900">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} aria-describedby={note ? `${id}-note` : undefined} className="size-5 accent-fire" />
          {field.label}
        </label>
        {note}
      </div>
    );
  }

  const Label = field.type === "list" ? "p" : "label";
  return (
    <div>
      <Label {...(Label === "label" && { htmlFor: id })} className="mb-1.5 block text-sm font-semibold text-navy-900">
        {field.label}
        {field.required && <span className="text-fire"> *</span>}
      </Label>
      <Control
        field={field}
        value={value}
        rowErrors={rowErrors}
        onChange={onChange}
        inputProps={{ id, "aria-invalid": error ? true : undefined, "aria-describedby": note ? `${id}-note` : undefined }}
      />
      {note}
    </div>
  );
}

function Control({ field, value, rowErrors, onChange, inputProps }) {
  const props = { ...inputProps, className: inputClass, value: value ?? "", placeholder: field.placeholder, onChange: (e) => onChange(e.target.value) };
  switch (field.type) {
    case "textarea":
      return <textarea rows={4} {...props} />;
    case "number":
      return <input type="number" min={field.min} max={field.max} {...props} />;
    case "select":
      // Option values can be numbers, but the DOM only knows text
      return (
        <select {...props} onChange={(e) => onChange(field.options.find((o) => String(o.value) === e.target.value).value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "ref":
      return <RefSelect field={field} props={props} />;
    case "image":
      return <ImageField value={value} onChange={onChange} inputId={inputProps.id} />;
    case "list":
      return <ListControl field={field} rows={value ?? []} errors={rowErrors} onChange={onChange} />;
    case "date":
      return <input type="date" {...props} />;
    default:
      return <input type="text" {...props} />;
  }
}

/** Dropdown with the entries of another collection, e.g. the category of a worship time. */
function RefSelect({ field, props }) {
  const { schema } = useAdmin();
  const { data: items, error } = useApi(`/collections/${field.collection}`);
  const { singular, titleField, subtitleField } = schema.collections[field.collection];
  if (error) return <ErrorNote error={error} />;
  if (items?.length === 0) {
    return (
      <Button to={`/content/${field.collection}/new`} variant="secondary">
        First create a {singular}
      </Button>
    );
  }
  return (
    <select {...props} disabled={!items}>
      <option value="">{items ? `Choose a ${singular}` : "Loading…"}</option>
      {items?.map((item) => (
        <option key={item._id} value={item._id}>
          {[item[titleField], item[subtitleField]].filter(Boolean).join(" · ")}
        </option>
      ))}
    </select>
  );
}

/** Entries inside a form. Each is one line; the open one shows its boxes. */
function ListControl({ field, rows, errors, onChange }) {
  const [open, setOpen] = useState(null);

  const move = (i, step) => {
    const next = [...rows];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    onChange(next);
    setOpen(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row, i) => {
        const rowErrors = errorsIn(errors, String(i));
        const name = row[field.titleField] || `New ${field.itemLabel}`;
        return (
          <div key={i} className={`rounded-xl border ${Object.keys(rowErrors).length ? "border-fire" : "border-line"}`}>
            <div className="flex items-center gap-1 p-2">
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1 text-left">
                <span aria-hidden="true" className={`text-muted transition-transform ${open === i ? "rotate-90" : ""}`}>
                  ›
                </span>
                <span className="min-w-0">
                  <b className="block truncate text-navy-900 group-hover:text-fire">{name}</b>
                  <span className="block truncate text-sm text-muted">{row[field.subtitleField]}</span>
                </span>
                {Object.keys(rowErrors).length > 0 && <span className="ml-auto text-sm font-medium text-fire">Check this</span>}
                {row.hidden && <span className="ml-auto rounded-md bg-sand px-2 py-0.5 text-xs font-bold text-muted">Hidden</span>}
              </button>
              <MoveButton label={`Move ${name} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </MoveButton>
              <MoveButton label={`Move ${name} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                ↓
              </MoveButton>
            </div>
            {open === i && (
              <div className="border-t border-line p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Fields fields={field.fields} values={row} errors={rowErrors} onChange={(next) => onChange(rows.map((r, k) => (k === i ? next : r)))} />
                </div>
                <Button
                  variant="danger"
                  className="mt-3 -ml-3"
                  onClick={() => {
                    onChange(rows.filter((_, k) => k !== i));
                    setOpen(null);
                  }}
                >
                  Remove this {field.itemLabel}
                </Button>
              </div>
            )}
          </div>
        );
      })}
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => {
          onChange([...rows, emptyValues(field.fields)]);
          setOpen(rows.length);
        }}
      >
        Add {field.itemLabel}
      </Button>
    </div>
  );
}
