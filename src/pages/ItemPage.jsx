import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api";
import EditForm from "../components/EditForm";
import { emptyValues } from "../components/Fields";
import { Button, ErrorNote, Loading, PageHeader } from "../components/ui";
import { savedMessage, useAdmin, useApi } from "../hooks";

export default function ItemPage() {
  const { name, id } = useParams();
  const { schema } = useAdmin();
  const collection = schema.collections[name];
  if (!collection) return <Navigate to="/" replace />;
  if (id === "new") return <ItemForm key={name} name={name} collection={collection} />;
  return <ExistingItem key={id} name={name} id={id} collection={collection} />;
}

function ExistingItem({ name, id, collection }) {
  const { data, error } = useApi(`/collections/${name}/${id}`);
  if (error) return <ErrorNote error={error} />;
  if (!data) return <Loading />;
  return <ItemForm name={name} collection={collection} item={data} />;
}

const PUBLISHED = { name: "published", label: "Show on the website", type: "boolean" };

function ItemForm({ name, collection, item }) {
  const { notify } = useAdmin();
  const navigate = useNavigate();
  const [query] = useSearchParams(); // "Add time" under a category fills in that category
  const path = `/collections/${name}`;

  const done = (result) => {
    notify(savedMessage(result));
    navigate(`/content/${name}`);
  };
  const save = async (values) => done(await api(item ? `${path}/${item._id}` : path, { method: item ? "PUT" : "POST", body: values }));
  const remove = async () => {
    if (!window.confirm(`Delete "${item[collection.titleField]}"? This cannot be undone. To only hide it, untick "${PUBLISHED.label}".`)) return;
    try {
      done(await api(`${path}/${item._id}`, { method: "DELETE" }));
    } catch (e) {
      notify(e.message, true);
    }
  };

  return (
    <>
      <PageHeader title={item ? item[collection.titleField] : `New ${collection.singular}`} help={collection.label} />
      <EditForm
        fields={[...collection.fields, PUBLISHED]}
        initial={item ?? { ...emptyValues(collection.fields), ...(collection.groupBy && { [collection.groupBy]: query.get(collection.groupBy) ?? "" }), published: true }}
        save={save}
      >
        <Button to={`/content/${name}`} variant="secondary">
          Cancel
        </Button>
        {item && (
          <Button variant="danger" className="ml-auto" onClick={remove}>
            Delete
          </Button>
        )}
      </EditForm>
    </>
  );
}
