import React, { useState } from "react";
export default function UsersPage({ data, api, load, E }) {
  const [search, S] = useState(""),
    [role, R] = useState("");
  async function update(id, body) {
    try {
      await api("/users/" + id, "PATCH", body);
      load();
    } catch (e) {
      E(e.message);
    }
  }
  return (
    <>
      <div className="filters">
        <input
          className="form-control"
          placeholder="Search name or email"
          aria-label="Search users"
          value={search}
          onChange={(e) => S(e.target.value)}
        />
        <select
          className="form-select"
          value={role}
          onChange={(e) => R(e.target.value)}
        >
          <option value="">All accounts</option>
          <option value="user">Users</option>
          <option value="provider">Providers</option>
        </select>
      </div>
      <div className="table-responsive panel">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Account</th>
              <th>Service / location</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data
              .filter(
                (x) =>
                  (!role || x.role === role) &&
                  (x.name + " " + x.email)
                    .toLowerCase()
                    .includes(search.toLowerCase()),
              )
              .map((x) => (
                <tr key={x._id}>
                  <td>
                    {x.name}
                    <br />
                    <small>{x.email}</small>
                  </td>
                  <td>{x.role}</td>
                  <td>
                    {x.service || "—"}
                    <br />
                    {x.location}
                    <br />
                    <small>
                      {x.experience ? x.experience + " years experience" : ""}{" "}
                      {x.about}
                    </small>
                  </td>
                  <td>
                    {x.blocked ? "Blocked" : "Active"}
                    {x.role === "provider" && (
                      <p>{x.verified ? "Verified" : "Pending verification"}</p>
                    )}
                  </td>
                  <td>
                    {x.role === "provider" && (
                      <button
                        onClick={() => update(x._id, { verified: !x.verified })}
                      >
                        {x.verified
                          ? "Revoke verification"
                          : "Approve provider"}
                      </button>
                    )}
                    {x.role !== "admin" && (
                      <button
                        onClick={() => update(x._id, { blocked: !x.blocked })}
                      >
                        {x.blocked ? "Unblock" : "Block"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
