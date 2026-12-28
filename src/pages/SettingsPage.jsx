import { api } from "../api";
import EditForm from "../components/EditForm";
import { Card, ErrorNote, Loading, PageHeader } from "../components/ui";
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
    <Card className="mb-5 flex items-start gap-3 p-4 text-sm">
      <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${video ? "bg-fire" : error ? "bg-amber-500" : "bg-mint"}`} />
      <div>
        <b className="block text-navy-900">{error ? "The YouTube check is not working" : video ? `LIVE now: ${video.title}` : "Not live now"}</b>
        <span className="text-muted">{error ?? `Channel: ${channel}. Last checked ${time}.`}</span>
      </div>
    </Card>
  );
}
