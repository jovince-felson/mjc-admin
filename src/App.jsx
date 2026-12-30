import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api, setLoggedOutHandler } from "./api";
import Layout from "./components/Layout";
import { ErrorNote, Loading, Notice } from "./components/ui";
import { AdminContext } from "./hooks";
import AccountPage from "./pages/AccountPage";
import DashboardPage from "./pages/DashboardPage";
import ItemPage from "./pages/ItemPage";
import ListPage from "./pages/ListPage";
import LoginPage from "./pages/LoginPage";
import PrayersPage from "./pages/PrayersPage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
  // undefined: checking, null: logged out, string: logged in
  const [email, setEmail] = useState(undefined);
  const [schema, setSchema] = useState(null);
  const [error, setError] = useState(null);
  const [newCount, setNewCount] = useState(0);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setLoggedOutHandler(() => setEmail(null));
    api("/me")
      .then((me) => setEmail(me.email))
      .catch((e) => (e.status === 401 ? setEmail(null) : setError(e)));
  }, []);

  const refreshNewCount = useCallback(() => {
    api("/prayers?status=new")
      .then((r) => setNewCount(r.newCount))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!email) return;
    api("/schema").then(setSchema).catch(setError);
    refreshNewCount();
  }, [email, refreshNewCount]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const context = useMemo(
    () => ({ schema, refreshNewCount, setNewCount, notify: (text, isError = false) => setNotice({ text, isError }) }),
    [schema, refreshNewCount],
  );

  const logout = async () => {
    try {
      await api("/logout", { method: "POST" });
      setEmail(null);
    } catch (e) {
      context.notify(e.message, true);
    }
  };

  if (error) return <div className="mx-auto max-w-md p-8"><ErrorNote error={error} /></div>;
  if (email === undefined) return <Loading />;
  if (email === null) return <LoginPage onLogin={setEmail} />;
  if (!schema) return <Loading />;

  return (
    <AdminContext.Provider value={context}>
      <Routes>
        <Route element={<Layout email={email} newCount={newCount} onLogout={logout} />}>
          <Route index element={<DashboardPage />} />
          <Route path="prayers" element={<PrayersPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="account" element={<AccountPage email={email} />} />
          <Route path="content/:name" element={<ListPage />} />
          <Route path="content/:name/:id" element={<ItemPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Notice notice={notice} />
    </AdminContext.Provider>
  );
}
