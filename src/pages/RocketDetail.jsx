import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useRockets } from "../context/useRockets";
import { getRocketById } from "../services/rocketService";

import RocketImage from "../components/RocketImage";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";

function RocketDetail() {
  const { id } = useParams();
  const { rockets } = useRockets();

  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState({
    requestKey: null,
    rocket: null,
    error: null,
  });

  const localRocket = useMemo(
    () =>
      rockets.find(
        (item) =>
          item.isLocal && String(item.id) === String(id)
      ),
    [rockets, id]
  );

  const requestKey = `${id}-${retryCount}`;

  useEffect(() => {
    if (localRocket) return;

    let cancelled = false;

    const loadRocket = async () => {
      try {
        const data = await getRocketById(id);

        if (!cancelled) {
          setResult({
            requestKey,
            rocket: data,
            error: null,
          });
        }
      } catch (err) {
        console.error("Failed to fetch rocket:", err);

        if (!cancelled) {
          setResult({
            requestKey,
            rocket: null,
            error:
              err.response?.data?.detail ||
              err.message ||
              "Failed to load rocket details.",
          });
        }
      }
    };

    loadRocket();

    return () => {
      cancelled = true;
    };
  }, [id, localRocket, requestKey]);

  const rocket =
    localRocket ||
    (result.requestKey === requestKey
      ? result.rocket
      : null);

  const error =
    !localRocket && result.requestKey === requestKey
      ? result.error
      : null;

  const loading =
    !localRocket && result.requestKey !== requestKey;

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="container">
        <ErrorState
          message={error}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  if (!rocket) {
    return (
      <div className="container">
        <h2>Rocket not found</h2>
        <Link to="/">Back to Rockets</Link>
      </div>
    );
  }

  const firstFlightDate = rocket.maiden_flight
    ? new Date(rocket.maiden_flight)
    : null;

  const formattedFirstFlight =
    firstFlightDate &&
    !Number.isNaN(firstFlightDate.getTime())
      ? firstFlightDate.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "Not available";

  const details = [
    {
      label: "Cost per Launch",
      value:
        rocket.launch_cost != null &&
        Number.isFinite(Number(rocket.launch_cost))
          ? `$${Number(rocket.launch_cost).toLocaleString("en-US")}`
          : "Not available",
    },
    {
      label: "Country",
      value:
        rocket.manufacturer?.country_code ||
        "Not available",
    },
    {
      label: "First Flight",
      value: formattedFirstFlight,
    },
  ];

  return (
    <div className="container">
      <Link to="/" className="back-link">
        &larr; Back to Rockets
      </Link>

      <div className="rocket-detail">
        <RocketImage
          src={rocket.image_url}
          alt={rocket.full_name}
          className="detail-image"
        />

        <div className="detail-info">
          <h1>{rocket.full_name || "Unknown Rocket"}</h1>

          <p className="description">
            {rocket.description || "No description available."}
          </p>

          <div className="detail-grid">
            {details.map((detail) => (
              <div
                className="detail-item"
                key={detail.label}
              >
                <span>{detail.label}</span>
                <strong>{detail.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RocketDetail;