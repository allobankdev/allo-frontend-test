import {
  useCallback,
  useEffect,
  useState,
} from "react";

import RocketContext from "./RocketContext";
import { getRockets } from "../services/rocketService";

export const RocketProvider = ({ children }) => {
  const [apiRockets, setApiRockets] = useState([]);
  const [localRockets, setLocalRockets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const rockets = [...localRockets, ...apiRockets];

  useEffect(() => {
    let cancelled = false;

    const loadRockets = async () => {
      try {
        const data = await getRockets();

        if (!cancelled) {
          setApiRockets(data);
          setError(null);
        }
      } catch (err) {
        console.error("Failed to fetch rockets:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
              err.message ||
              "Failed to load rockets. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRockets();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const fetchRockets = useCallback(() => {
    setLoading(true);
    setError(null);
    setRetryCount((prev) => prev + 1);
  }, []);

  const addRocket = (newRocket) => {
    setLocalRockets((prevRockets) => [
      newRocket,
      ...prevRockets,
    ]);
  };

  return (
    <RocketContext.Provider
      value={{
        rockets,
        loading,
        error,
        fetchRockets,
        addRocket,
      }}
    >
      {children}
    </RocketContext.Provider>
  );
};