import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api } from "../api";
import { imageSrc } from "../components/ImageField";
import { Button, Card, ErrorNote, Loading, MoveButton, PageHeader } from "../components/ui";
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
      <Card className="p-10 text-center text-muted">Nothing here yet.</Card>
    ) : (
      <Card className="divide-y divide-line">
        {rows.map((item, i) => (
          <div key={item._id} className="flex items-center gap-4 p-4">
            {collection.imageField && item[collection.imageField] && (
              <img src={imageSrc(item[collection.imageField], schema.siteUrl)} alt="" className="hidden h-12 w-20 rounded-lg bg-sand object-cover sm:block" />
            )}
            <Link to={`/content/${name}/${item._id}`} className="group min-w-0 flex-1">
              <b className="block truncate text-navy-900 group-hover:text-fire">{item[collection.titleField]}</b>
              <span className="block truncate text-sm text-muted">{item[collection.subtitleField]}</span>
            </Link>
            {!item.published && <span className="rounded-md bg-sand px-2 py-0.5 text-xs font-bold text-muted">Hidden</span>}
            <div className="flex gap-1">
              <MoveButton label={`Move ${item[collection.titleField]} up`} disabled={busy || i === 0} onClick={() => swap(item, rows[i - 1])}>
                ↑
              </MoveButton>
              <MoveButton label={`Move ${item[collection.titleField]} down`} disabled={busy || i === rows.length - 1} onClick={() => swap(item, rows[i + 1])}>
                ↓
              </MoveButton>
            </div>
          </div>
        ))}
      </Card>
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
      <Card className="p-10 text-center text-muted">
        <p className="mb-4">First create a {groupSingular}, then add its {singular}s.</p>
        <Button to={`/content/${field.collection}/new`}>Add {groupSingular}</Button>
      </Card>
    );
  }
  return groups.map((group) => (
    <section key={group._id} className="mb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
          {group[titleField]}
          {!group.published && <span className="rounded-md bg-sand px-2 py-0.5 text-xs font-bold text-muted">Hidden</span>}
        </h2>
        <Button to={`/content/${name}/new?${field.name}=${group._id}`} variant="secondary">
          Add {singular}
        </Button>
      </div>
      {renderRows(items.filter((item) => item[field.name] === group._id))}
    </section>
  ));
}
