import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api } from "../api";
import { imageSrc } from "../components/ImageField";
import { Button, Empty, ErrorNote, HiddenMark, Loading, MoveButton, PageHeader } from "../components/ui";
import { savedMessage, useAdmin, useApi } from "../hooks";

export default function ListPage() {
  const { name } = useParams();
  const { schema } = useAdmin();
  const collection = schema.collections[name];
  return collection ? <List key={name} name={name} collection={collection} /> : <Navigate to="/" replace />;
}

function List({ name, collection }) {
  const { schema, notify } = useAdmin();
  const { data: items, error, setData, reload } = useApi(`/collections/${name}`);
  const groupField = collection.fields.find((f) => f.name === collection.groupBy);
  const [busy, setBusy] = useState(false);

  /** Swaps two entries that are neighbours on the screen. */
  const swap = async (a, b) => {
    const next = items.map((item) => (item === a ? b : item === b ? a : item));
    setData(next);
    setBusy(true);
    try {
      notify(savedMessage(await api(`/collections/${name}/order`, { method: "PUT", body: { ids: next.map((i) => i._id) } })));
    } catch (e) {
      notify(e.message, true);
      reload();
    } finally {
      setBusy(false);
    }
  };

  const renderRows = (rows) =>
    rows.length === 0 ? (
      <Empty>No {collection.singular} here yet.</Empty>
    ) : (
      <ol className="card divide-y divide-rule">
        {rows.map((item, i) => (
          <li key={item._id} className="flex items-center gap-4 px-4 py-2.5 sm:px-5">
            <span className="w-5 shrink-0 text-right text-muted tabular-nums">{i + 1}</span>
            {collection.imageField && item[collection.imageField] && (
              <img src={imageSrc(item[collection.imageField], schema.siteUrl)} alt="" className="hidden h-12 w-20 rounded-lg bg-page object-cover sm:block" />
            )}
            <Link to={`/content/${name}/${item._id}`} className="group min-w-0 flex-1 items-baseline gap-6 py-1 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
              <b className="block truncate font-medium group-hover:text-brand">{item[collection.titleField] || "(no title)"}</b>
              <span className="block truncate text-muted">{item[collection.subtitleField]}</span>
            </Link>
            {!item.published && <HiddenMark />}
            <div className="flex">
              <MoveButton label={`Move ${item[collection.titleField]} up`} disabled={busy || i === 0} onClick={() => swap(item, rows[i - 1])}>
                ↑
              </MoveButton>
              <MoveButton label={`Move ${item[collection.titleField]} down`} disabled={busy || i === rows.length - 1} onClick={() => swap(item, rows[i + 1])}>
                ↓
              </MoveButton>
            </div>
          </li>
        ))}
      </ol>
    );

  return (
    <>
      <PageHeader title={collection.label} help={collection.help ?? "The website shows them in this order."}>
        <Button to={`/content/${name}/new`}>Add {collection.singular}</Button>
      </PageHeader>
      {error && <ErrorNote error={error} />}
      {!items && !error && <Loading />}
      {items && groupField && <Groups field={groupField} name={name} items={items} singular={collection.singular} renderRows={renderRows} />}
      {items && !groupField && renderRows(items)}
    </>
  );
}

/** The list under a heading for each entry it can belong to, e.g. the times under their category. */
function Groups({ field, name, items, singular, renderRows }) {
  const { schema } = useAdmin();
  const { data: groups, error } = useApi(`/collections/${field.collection}`);
  const { titleField, singular: groupSingular } = schema.collections[field.collection];
  if (error) return <ErrorNote error={error} />;
  if (!groups) return <Loading />;
  if (!groups.length) {
    return (
      <Empty>
        <p className="mb-4">
          First create a {groupSingular}, then add its {singular}s.
        </p>
        <Button to={`/content/${field.collection}/new`}>Add {groupSingular}</Button>
      </Empty>
    );
  }
  return groups.map((group) => (
    <section key={group._id} className="mb-10">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <h2 className="flex items-center gap-3 text-lg font-semibold">
          {group[titleField]}
          {!group.published && <HiddenMark />}
        </h2>
        <Button to={`/content/${name}/new?${field.name}=${group._id}`} variant="secondary">
          Add {singular}
        </Button>
      </div>
      {renderRows(items.filter((item) => item[field.name] === group._id))}
    </section>
  ));
}
