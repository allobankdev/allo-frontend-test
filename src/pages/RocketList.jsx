import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import RocketImage from "../components/RocketImage";

import { useRockets } from "../context/useRockets";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";
import SearchBar from "../components/SearchBar";
import AddRocketModal from "../components/AddRocketModal";

function RocketList() {
  const {
    rockets,
    loading,
    error,
    fetchRockets,
    addRocket,
  } = useRockets();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const filteredRockets = useMemo(() => {
    return rockets.filter((rocket) =>
      (rocket.full_name || "")
        .toLowerCase()
        .includes(search.toLowerCase().trim())
    );
  }, [rockets, search]);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={fetchRockets}
      />
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>SpaceX Rockets</h1>
          <p>
            Explore the rockets developed by SpaceX.
          </p>
        </div>

        <button
          className="add-button"
          onClick={() => setShowModal(true)}
        >
          + Add Rocket
        </button>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
      />

      <p className="result-count">
        Showing {filteredRockets.length} of {rockets.length} rockets
      </p>

      {filteredRockets.length === 0 ? (
        <div className="empty-state">
          <h2>No rockets found</h2>
          <p>
            Try another keyword or add a new rocket.
          </p>
        </div>
      ) : (
        <div className="rocket-grid">
          {filteredRockets.map((rocket) => (
            <Link
              to={`/rockets/${rocket.id}`}
              key={rocket.id}
              className="rocket-card"
            >
              <RocketImage
                src={rocket.image_url}
                alt={rocket.full_name}
                className="rocket-card-image"
              />

              <div className="rocket-info">
                <div className="rocket-card-heading">
                  <h2>
                    {rocket.full_name || "Unknown Rocket"}
                  </h2>

                  {rocket.isLocal && (
                    <span className="local-badge">
                      Local
                    </span>
                  )}
                </div>

                <p>
                  {rocket.description ||
                    "No description available."}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <AddRocketModal
          onClose={() => setShowModal(false)}
          onSubmit={addRocket}
        />
      )}
    </div>
  );
}

export default RocketList;

