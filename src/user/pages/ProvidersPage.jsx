import React, { useState } from "react";
import { getCurrentPositionAsync, formatDistance } from "../../utils/location";

export default function ProvidersPage({ data = [], query = "", Q, P, E }) {
  const [availableOnly, setAvailableOnly] = useState(false);
  const [service, setService] = useState("");
  const [sort, setSort] = useState("rating");
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);

  const handleLocate = async () => {
    setLocating(true);
    try {
      const pos = await getCurrentPositionAsync();
      setCoords(pos);
      setSort("distance");
    } catch (err) {
      if (E) E(err.message || "Location unavailable.");
    } finally {
      setLocating(false);
    }
  };

  const calcDistance = (x) => {
    if (!coords || x.latitude == null || x.longitude == null) return null;
    const rad = (n) => (n * Math.PI) / 180;
    const a =
      Math.sin(rad(x.latitude - coords.latitude) / 2) ** 2 +
      Math.cos(rad(coords.latitude)) *
        Math.cos(rad(x.latitude)) *
        Math.sin(rad(x.longitude - coords.longitude) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const categories = [...new Set(data.map((provider) => provider.service).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const results = data
    .map((x) => ({
      ...x,
      distance: x.distance != null ? x.distance : calcDistance(x),
    }))
    .filter((x) => {
      const matchesAvail = !availableOnly || x.available;
      const matchesService = !service || x.service === service;
      const term = (
        (x.name || "") +
        " " +
        (x.service || "") +
        " " +
        (x.location || "")
      ).toLowerCase();
      const matchesQuery = term.includes((query || "").toLowerCase());
      return matchesAvail && matchesService && matchesQuery;
    })
    .sort((a, b) => {
      if (sort === "rating") return (b.rating || 0) - (a.rating || 0);
      if (sort === "distance")
        return (a.distance ?? Infinity) - (b.distance ?? Infinity);
      return (a.name || "").localeCompare(b.name || "");
    });

  return (
    <>
      <div className="filters d-flex gap-2 flex-wrap align-items-center mb-3">
        <input
          className="form-control"
          aria-label="Find providers"
          placeholder="Search name, service, or city"
          value={query}
          onChange={(e) => Q(e.target.value)}
          style={{ maxWidth: "280px" }}
        />

        <select
          className="form-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{ maxWidth: "180px" }}
        >
          <option value="rating">Highest rating</option>
          <option value="distance">Nearest first</option>
          <option value="name">Sort by name</option>
        </select>

        <select
          className="form-select"
          aria-label="Filter by service category"
          value={service}
          onChange={(e) => setService(e.target.value)}
          style={{ maxWidth: "210px" }}
        >
          <option value="">All service categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>

        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={handleLocate}
          disabled={locating}
        >
          {locating ? "Locating…" : "Use my location"}
        </button>

        <label className="d-flex align-items-center gap-2 mb-0 ms-2">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Available now
        </label>
      </div>

      <div className="cards">
        {results.map((x) => (
          <article key={x._id} className="panel">
            <span className="badge bg-success">Verified</span>
            <h3 className="mt-3 mb-1">{x.name}</h3>
            <p className="text-primary fw-bold mb-1">
              {x.service} · {x.location || "Location not set"}
            </p>
            <p className="text-muted small mb-1">
              {x.reviewCount
                ? `★ ${x.rating.toFixed(1)} (${x.reviewCount} reviews)`
                : "No reviews yet"}
            </p>
            <p className="small mb-2">
              {x.distance !== null
                ? `${formatDistance(x.distance)} away`
                : "Distance unavailable"}{" "}
              · {x.available ? "Available" : "Offline"}
            </p>
            {x.about && <p className="small text-muted">{x.about}</p>}
            <button
              type="button"
              className="primary mt-2"
              disabled={!x.available}
              onClick={() => {
                Q(x.service);
                P("New request");
              }}
            >
              {x.available ? "Request service →" : "Offline"}
            </button>
          </article>
        ))}
      </div>

      {!results.length && (
        <div className="panel mt-3 text-center py-4">
          <p className="mb-2">No providers match these filters.</p>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => {
              Q("");
              setAvailableOnly(false);
              setService("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
