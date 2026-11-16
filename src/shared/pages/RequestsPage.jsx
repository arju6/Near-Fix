import React, { useState } from "react";

const next = {
  Pending: "Accepted",
  Accepted: "On the Way",
  "On the Way": "In Progress",
  "In Progress": "Completed",
};

const stages = [
  "Pending",
  "Accepted",
  "On the Way",
  "In Progress",
  "Completed",
];

export default function RequestsPage({ session, data = [], api, load, E, P }) {
  const [filter, F] = useState("");
  const [query, Q] = useState("");

  async function action(id, status) {
    try {
      await api("/requests/" + id, "PATCH", { status });
      load();
    } catch (e) {
      E(e.message);
    }
  }

  const filtered = data.filter(
    (x) =>
      (!filter || x.status === filter) &&
      (x.service + " " + (x.location || "") + " " + (x.description || ""))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  return (
    <>
      <div className="filters d-flex gap-2 flex-wrap mb-3">
        <input
          className="form-control"
          aria-label="Search requests"
          placeholder="Search service or location"
          value={query}
          onChange={(e) => Q(e.target.value)}
          style={{ maxWidth: "260px" }}
        />

        <select
          className="form-select"
          value={filter}
          onChange={(e) => F(e.target.value)}
          style={{ maxWidth: "180px" }}
        >
          <option value="">All statuses</option>
          {[...stages, "Cancelled"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {!filtered.length && (
        <p className="panel text-muted">No service requests found.</p>
      )}

      {filtered.map((x) => (
        <article key={x._id} className="panel my-3">
          <div className="request-title d-flex justify-content-between align-items-center mb-2">
            <h3 className="mb-0">{x.service}</h3>
            <div className="d-flex align-items-center gap-2">
              {x.emergency && <span className="badge urgent-badge">Urgent</span>}
              <span className="badge bg-primary">{x.status}</span>
            </div>
          </div>

          <p className="mb-1">{x.description}</p>
          <p className="text-muted small mb-2">
            📍 {x.location}
            {session.user.role === "provider" && x.user?.name && (
              <span className="ms-3">
                Customer: <strong>{x.user.name}</strong>
              </span>
            )}
            {session.user.role === "provider" && x.user?.phone && (
              <a href={`tel:${x.user.phone}`} className="ms-2">
                📞 Call customer: {x.user.phone}
              </a>
            )}
            {session.user.role === "user" && x.provider?.name && (
              <span className="ms-3">
                Provider: <strong>{x.provider.name}</strong>
              </span>
            )}
            {session.user.role === "user" && x.provider?.phone && (
              <a href={"tel:" + x.provider.phone} className="ms-2">
                📞 Call provider: {x.provider.phone}
              </a>
            )}
            {session.user.role === "admin" && <span className="ms-3">Customer: <strong>{x.user?.name || "—"}</strong></span>}
          </p>

          <div className="timeline">
            {stages.map((s, i) => (
              <span
                key={s}
                className={
                  stages.indexOf(x.status) >= i
                    ? "done"
                    : x.status === "Cancelled"
                      ? "cancelled"
                      : ""
                }
              >
                {s}
              </span>
            ))}
          </div>

          <p className="text-muted small mt-2">
            {x.estimate !== undefined
              ? `Estimated cost: ₹${x.estimate}`
              : "Cost: awaiting estimate"}{" "}
            ·{" "}
            {x.arrivalMinutes !== undefined
              ? `Arrival: ~${x.arrivalMinutes} min`
              : "Arrival: awaiting estimate"}
          </p>

          {/* Provider actions */}
          {session.user.role === "provider" && next[x.status] && (
            <div className="d-flex gap-2 flex-wrap align-items-center mt-3 pt-2 border-top">
              <button
                className="primary"
                onClick={() => action(x._id, next[x.status])}
              >
                {x.status === "Pending"
                  ? "Accept request"
                  : "Mark " + next[x.status]}
              </button>

              {x.status === "Pending" ? (
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => action(x._id, "Rejected")}
                >
                  Decline
                </button>
              ) : (
                <form
                  className="estimate-form d-flex align-items-end gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api(
                        "/requests/" + x._id + "/estimate",
                        "PATCH",
                        Object.fromEntries(new FormData(e.target)),
                      );
                      load();
                    } catch (e) {
                      E(e.message);
                    }
                  }}
                >
                  <label className="mb-0">
                    Cost (₹)
                    <input
                      className="form-control"
                      name="estimate"
                      type="number"
                      min="0"
                      required
                      defaultValue={x.estimate}
                      style={{ maxWidth: "120px" }}
                    />
                  </label>
                  <label className="mb-0">
                    Arrival (mins)
                    <input
                      className="form-control"
                      name="arrivalMinutes"
                      type="number"
                      min="0"
                      required
                      defaultValue={x.arrivalMinutes}
                      style={{ maxWidth: "120px" }}
                    />
                  </label>
                  <button type="submit" className="btn btn-secondary">
                    Save estimate
                  </button>
                </form>
              )}
            </div>
          )}

          {/* User actions */}
          {session.user.role === "user" && (
            <div className="d-flex gap-2 mt-2">
              {["Pending", "Accepted"].includes(x.status) && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => action(x._id, "Cancelled")}
                >
                  Cancel request
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => P("Feedback")}
              >
                Review or report issue
              </button>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
