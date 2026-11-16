import React, { useEffect, useState } from "react";
export default function FeedbackPage({ api, session, E }) {
  const [items, setItems] = useState([]),
    [jobs, setJobs] = useState([]),
    [message, M] = useState(""),
    [kind, K] = useState("complaint");
  const load = () =>
    api("/feedback")
      .then(setItems)
      .catch((e) => E(e.message));
  useEffect(() => {
    load();
    api("/requests")
      .then(setJobs)
      .catch((e) => E(e.message));
  }, []);
  async function send(e) {
    e.preventDefault();
    M("");
    try {
      await api(
        "/feedback",
        "POST",
        Object.fromEntries(new FormData(e.target)),
      );
      M("Feedback submitted");
      e.target.reset();
      load();
    } catch (e) {
      E(e.message);
    }
  }
  return (
    <>
      {message && <p role="status">{message}</p>}
      {session.user.role === "user" && (
        <form className="panel" onSubmit={send}>
          <h3>Share feedback or report a problem</h3>
          <p className="form-intro">Your feedback helps us keep service quality high.</p>
          <label>
            Request
            <select className="form-select" required name="request">
              <option value="">{kind === "review" ? "Select completed request" : "Select request"}</option>
              {jobs.filter((job) => {
                const eligible = kind !== "review" || job.status === "Completed";
                const exists = items.some((item) =>
                  String(item.request?._id || item.request) === String(job._id) && item.kind === kind,
                );
                return eligible && !exists;
              }).map((j) => (
                <option key={j._id} value={j._id}>
                  {j.service} · {j.status} · {j.location}
                </option>
              ))}
            </select>
            {!jobs.some((job) => {
              const eligible = kind !== "review" || job.status === "Completed";
              return eligible && !items.some((item) => String(item.request?._id || item.request) === String(job._id) && item.kind === kind);
            }) && <small className="form-hint">{kind === "review" ? "You can review a service after it is completed." : "There are no requests available for feedback."}</small>}
          </label>
          <label>
            Type
            <select className="form-select" name="kind" value={kind} onChange={(e) => K(e.target.value)}>
              <option value="complaint">Complaint</option>
              <option value="review">Review completed service</option>
            </select>
          </label>
          {kind === "review" && <label>
            Rating
            <select className="form-select" name="rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>}
          <label>
            Message
            <textarea
              className="form-control"
              name="text"
              required
              maxLength={2000}
            />
          </label>
          <button className="primary" disabled={!jobs.some((job) => {
            const eligible = kind !== "review" || job.status === "Completed";
            return eligible && !items.some((item) => String(item.request?._id || item.request) === String(job._id) && item.kind === kind);
          })}>Submit feedback</button>
        </form>
      )}
      {!items.length && <p className="panel mt-3">No feedback yet.</p>}
      {items.map((x) => (
        <article key={x._id} className="panel my-3">
          <h4>
            {x.kind === "review"
              ? "★ " + x.rating + " / 5"
              : "Complaint · " + x.status}
          </h4>
          <p>
            {x.user?.name} · {x.request?.service}
          </p>
          <p>{x.text}</p>
          {session.user.role === "admin" &&
            (x.kind === "complaint" ? (
              <select
                aria-label="Complaint status"
                value={x.status}
                onChange={async (e) => {
                  try {
                    await api("/feedback/" + x._id, "PATCH", {
                      status: e.target.value,
                    });
                    load();
                  } catch (e) {
                    E(e.message);
                  }
                }}
              >
                {["Open", "In Review", "Resolved"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <button
                onClick={async () => {
                  try {
                    await api("/feedback/" + x._id, "PATCH", {
                      hidden: !x.hidden,
                    });
                    load();
                  } catch (e) {
                    E(e.message);
                  }
                }}
              >
                {x.hidden ? "Restore review" : "Hide review"}
              </button>
            ))}
        </article>
      ))}
    </>
  );
}
