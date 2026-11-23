import React from "react";
import { DEFAULT_SERVICES } from "../../utils/services";

const serviceIcon = (service) => {
  const name = service.toLowerCase();
  if (name.includes("elect") || name.includes("wire")) return "⚡";
  if (name.includes("plumb") || name.includes("pipe")) return "🚰";
  if (name.includes("vehicle") || name.includes("car")) return "🚗";
  if (name.includes("massage") || name.includes("spa")) return "🧖";
  if (name.includes("ac ") || name.includes("air condition")) return "❄️";
  if (name.includes("clean")) return "🧹";
  return "🔧";
};

export default function HomePage({ data = [], P, Q, services = [] }) {
  const activeRequests = data.filter((x) =>
    ["Pending", "Accepted", "On the Way", "In Progress"].includes(x.status),
  ).length;
  const completedRequests = data.filter((x) => x.status === "Completed").length;
  const serviceOrder = new Map(DEFAULT_SERVICES.map((name, index) => [name, index]));
  const sortedServices = services.length
    ? [...services].sort((a, b) =>
        (serviceOrder.get(a) ?? DEFAULT_SERVICES.length) -
        (serviceOrder.get(b) ?? DEFAULT_SERVICES.length),
      )
    : DEFAULT_SERVICES;
  const displayServices = sortedServices.filter((service) => service !== "Home Massage & Spa");

  return (
    <>
      <section className="uc-hero">
        <div className="uc-hero-copy">
          <h1>Local help for repairs and roadside assistance</h1>
          <p className="uc-hero-description">Connect with trusted professionals near you and get the job done.</p>
          <div className="uc-category-box">
            {displayServices.map((service) => (
              <button key={service} className="uc-category" onClick={() => { Q(service); P("Providers"); }}>
                <span className="uc-category-image">{serviceIcon(service)}</span>
                <span>{service}</span>
              </button>
            ))}
          </div>
          <div className="uc-stats">
            <div><span className="uc-stat-icon">✓</span><div><strong>Verified</strong><small>Local professionals</small></div></div>
            <div><span className="uc-stat-icon people">↗</span><div><strong>Quick</strong><small>Easy service requests</small></div></div>
          </div>
        </div>
        <div className="uc-photo-grid">
          <div className="uc-photo"><img src="/categories/electrician.jpg" alt="Electrician repairing an electrical panel" /></div>
          <div className="uc-photo"><img src="/categories/plumber.jpg" alt="Plumbing faucet and shower fixture" /></div>
          <div className="uc-photo"><img src="/categories/appliance.jpg" alt="Technician working on an appliance" /></div>
          <div className="uc-photo"><img src="/categories/vehicle.jpg" alt="Mechanic repairing a vehicle engine" /></div>
        </div>
      </section>

      <section className="uc-spotlight">
        <h2>In the spotlight</h2>
        <div className="uc-spotlight-cards">
          {displayServices.map((service, i) => (
            <button key={service} className="uc-spotlight-card" onClick={() => { Q(service); P("Providers"); }}>
              <span>{serviceIcon(service)}</span><strong>{service}</strong><small>Find nearby help for your repair</small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel uc-activity">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h4 className="mb-0">Your recent activity</h4>
          <button className="btn btn-link p-0 text-decoration-none" onClick={() => P("Requests")}>View all ({data.length}) →</button>
        </div>
        <p className="mb-3 text-muted">{data.length} total requests · {activeRequests} active · {completedRequests} completed</p>
        {data.length ? data.slice(0, 3).map((req) => (
          <div key={req._id} className="d-flex justify-content-between align-items-center p-2 rounded bg-light border flex-wrap gap-2 mb-2">
            <div><strong>{req.service}</strong><span className="text-muted ms-2 small">📍 {req.location || "Location not specified"}</span></div>
            <div className="d-flex align-items-center gap-2"><span className="badge bg-primary">{req.status}</span><button className="btn btn-sm btn-outline-secondary" onClick={() => P("Requests")}>Details</button></div>
          </div>
        )) : <p className="text-muted mb-0">No service requests yet.</p>}
      </section>
    </>
  );
}
