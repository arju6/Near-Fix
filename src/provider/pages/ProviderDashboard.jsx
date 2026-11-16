import React from "react";

export default function ProviderDashboard({
  session,
  data = [],
  P,
  api,
  save,
  E,
}) {
  const user = session?.user;

  const active = data.filter((x) =>
    ["Accepted", "On the Way", "In Progress"].includes(x.status),
  );
  const incoming = data.filter((x) => x.status === "Pending");
  const completed = data.filter((x) => x.status === "Completed");

  return (
    <>
      <section className="panel mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h3 className="mb-1">Hello, {user?.name}</h3>
            <p className="text-muted mb-0 small">
              {user?.verified ? (
                <span className="text-success">
                  Verified Provider · {user?.service || "General"}
                </span>
              ) : (
                <span className="text-warning">
                  Awaiting administrator verification
                </span>
              )}
              {user?.location && ` · 📍 ${user.location}`}
            </p>
          </div>

          <div className="d-flex gap-2 align-items-center flex-wrap">
            <button
              type="button"
              className={user?.available ? "primary" : "btn btn-secondary"}
              onClick={async () => {
                try {
                  save({
                    ...session,
                    user: await api("/profile", "PATCH", {
                      available: !user.available,
                    }),
                  });
                } catch (e) {
                  E(e.message);
                }
              }}
            >
              {user?.available
                ? "Available · Go offline"
                : "Offline · Go available"}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => P("Profile")}
            >
              Edit profile →
            </button>
          </div>
        </div>
      </section>

      <div className="cards mb-4">
        {[
          ["Incoming requests", incoming.length],
          ["Active jobs", active.length],
          ["Completed jobs", completed.length],
        ].map(([title, count]) => (
          <div className="panel" key={title}>
            <h1>{count}</h1>
            <p className="mb-0 text-muted">{title}</p>
          </div>
        ))}
      </div>

      <section className="panel mt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">Active jobs ({active.length})</h4>
          <button
            type="button"
            className="btn btn-link p-0 text-decoration-none"
            onClick={() => P("Requests")}
          >
            Manage all jobs →
          </button>
        </div>

        {active.length ? (
          <div className="d-flex flex-column gap-2">
            {active.map((x) => (
              <div
                key={x._id}
                className="d-flex justify-content-between align-items-center p-3 rounded bg-light border flex-wrap gap-2"
              >
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <strong>{x.service}</strong>
                    <span className="badge bg-primary">{x.status}</span>
                  </div>
                  <p className="mb-1 small">
                    📍 {x.location}
                    {x.user?.name && (
                      <span className="ms-2 text-muted">
                        · Customer: {x.user.name}
                      </span>
                    )}
                    {x.user?.phone && (
                      <a href={`tel:${x.user.phone}`} className="ms-2">
                        📞 {x.user.phone}
                      </a>
                    )}
                  </p>
                  <p className="mb-0 text-secondary small">{x.description}</p>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => P("Requests")}
                >
                  Update job →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted mb-0">No active jobs in progress.</p>
        )}
      </section>
    </>
  );
}
