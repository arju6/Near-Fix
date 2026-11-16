import React, { useEffect, useState } from "react";

const lastSixMonths = () => Array.from({ length: 6 }, (_, index) => {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - (5 - index));
  return { year: date.getFullYear(), month: date.getMonth(), label: date.toLocaleDateString(undefined, { month: "short" }) };
});

const inMonth = (item, month) => {
  const date = new Date(item.createdAt || "");
  return !Number.isNaN(date.getTime()) && date.getFullYear() === month.year && date.getMonth() === month.month;
};

export default function AdminDashboard({ data, api, P, E }) {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    let alive = true;
    api("/users")
      .then((x) => {
        if (alive) setUsers(x);
      })
      .catch((e) => E(e.message));
    return () => {
      alive = false;
    };
  }, []);
  const providers = users.filter((x) => x.role === "provider");
  const months = lastSixMonths().map((month) => ({
    ...month,
    requests: data.filter((item) => inMonth(item, month)).length,
    signups: users.filter((item) => inMonth(item, month)).length,
  }));
  const maxMonthly = Math.max(1, ...months.flatMap((item) => [item.requests, item.signups]));
  const statuses = ["Pending", "Accepted", "On the Way", "In Progress", "Completed", "Cancelled"]
    .map((status) => ({ status, count: data.filter((item) => item.status === status).length }))
    .filter((item) => item.count > 0);
  const maxStatus = Math.max(1, ...statuses.map((item) => item.count));
  return (
    <>
      <div className="cards">
        {[
          ["Registered users", users.filter((x) => x.role === "user").length],
          ["Service providers", providers.length],
          ["Service requests", data.length],
          [
            "Awaiting verification",
            providers.filter((x) => !x.verified).length,
          ],
          [
            "Completed requests",
            data.filter((x) => x.status === "Completed").length,
          ],
          [
            "Active requests",
            data.filter((x) => !["Completed", "Cancelled"].includes(x.status))
              .length,
          ],
        ].map(([title, count]) => (
          <div className="panel" key={title}>
            <h1>{count}</h1>
            <p>{title}</p>
          </div>
        ))}
      </div>
      <section className="analytics-grid" aria-label="Platform analytics">
        <article className="panel analytics-panel">
          <div className="analytics-title"><div><span className="profile-eyebrow">LAST SIX MONTHS</span><h3>Platform activity</h3></div><span className="analytics-caption">New requests and account registrations</span></div>
          <div className="analytics-legend"><span><i className="legend-request" /> Requests</span><span><i className="legend-signup" /> Registrations</span></div>
          <div className="monthly-chart" role="img" aria-label="Monthly service requests and account registrations for the last six months">
            {months.map((month) => (
              <div className="month-column" key={`${month.year}-${month.month}`}>
                <div className="month-bars">
                  <span className="month-bar legend-request" style={{ height: `${month.requests ? Math.max(4, month.requests / maxMonthly * 100) : 0}%` }} title={`${month.requests} requests`} />
                  <span className="month-bar legend-signup" style={{ height: `${month.signups ? Math.max(4, month.signups / maxMonthly * 100) : 0}%` }} title={`${month.signups} registrations`} />
                </div>
                <span className="month-label">{month.label}</span>
                <span className="month-values">{month.requests} / {month.signups}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel analytics-panel">
          <div className="analytics-title"><div><span className="profile-eyebrow">CURRENT LIFECYCLE</span><h3>Request status</h3></div><span className="analytics-total">{data.length} total</span></div>
          {statuses.length ? <div className="status-chart">{statuses.map(({ status, count }) => (
            <div className="status-chart-row" key={status}><div><span>{status}</span><strong>{count}</strong></div><div className="status-track"><span style={{ width: `${count / maxStatus * 100}%` }} /></div></div>
          ))}</div> : <p className="analytics-empty">Request status analytics will appear once requests are created.</p>}
        </article>
      </section>
      <div className="panel mt-4">
        <h3>Provider verification</h3>
        <p>
          {providers.filter((x) => !x.verified).length} provider profiles need
          your review.
        </p>
        <button className="primary" onClick={() => P("Users")}>
          Manage users & providers →
        </button>
      </div>
      <div className="panel mt-4">
        <h3>Recent service requests</h3>
        {data.slice(0, 5).map((x) => (
          <p key={x._id}>
            <strong>{x.service}</strong> · {x.user?.name} · {x.status}
          </p>
        ))}
        {!data.length && <p>No service requests yet.</p>}
        <button onClick={() => P("Requests")}>Monitor all requests →</button>
      </div>
    </>
  );
}
