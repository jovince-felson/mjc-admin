import { api } from "../api";
import EditForm from "../components/EditForm";
import { ErrorNote, Loading, PageHeader } from "../components/ui";
import { savedMessage, useAdmin, useApi } from "../hooks";

export default function SettingsPage() {
  const { schema, notify } = useAdmin();
  const { data, error } = useApi("/settings");
  const { data: live, reload: reloadLive } = useApi("/live");
  return (
    <>
      <PageHeader title={schema.settings.label} help="Contact details, social links, live stream and senior pastor." />
      {error && <ErrorNote error={error} />}
      {!data && !error && <Loading />}
      {live && <LiveStatus live={live} />}
      {data && (
        <EditForm
          fields={schema.settings.fields}
          initial={data}
          save={async (values) => {
            notify(savedMessage(await api("/settings", { method: "PUT", body: values })));
            reloadLive();
          }}
        />
      )}
    </>
  );
}

/** What the server's YouTube check found last. */
function LiveStatus({ live: { video, error, channel, checkedAt } }) {
  if (!error && !checkedAt) return null; // not automatic
  const time = checkedAt && new Date(checkedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  return (
    <div className="card mb-5 px-5 py-4 sm:px-7">
      <b className={`block font-semibold ${error ? "text-red" : ""}`}>
        {error ? "The YouTube check is not working" : video ? `Live now: ${video.title}` : "Not live on YouTube now"}
      </b>
      <span className="text-muted">{error ?? `Channel: ${channel}. Last checked ${time}.`}</span>
    </div>
  );
}
