import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";

/** { schema, notify, refreshNewCount } shared by every page after login. */
export const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

/** Loads an API path. Returns { data, error, reload, setData }; data is null while loading. */
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });

  const reload = useCallback(() => {
    let current = true;
    api(path)
      .then((data) => current && setState({ path, data, error: null }))
      .catch((error) => current && setState({ path, data: null, error }));
    return () => {
      current = false;
    };
  }, [path]);

  useEffect(() => reload(), [reload]);

  const setData = (data) => setState((s) => ({ ...s, data }));
  // Never show the previous page's data under a new path
  return state.path === path ? { ...state, reload, setData } : { data: null, error: null, reload, setData };
}

/** Message after a save: also says when the website could not be refreshed. */
export const savedMessage = ({ siteUpdated }) =>
  siteUpdated ? "Saved. The website is updated." : "Saved. The website could not be reached, so it will show the change within an hour.";
