import React, { useState, useEffect } from "react";
export default function CategoriesPage({ api, E }) {
  const [items, S] = useState([]);
  const load = () =>
    api("/categories")
      .then(S)
      .catch((e) => E(e.message));
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api(
              "/categories",
              "POST",
              Object.fromEntries(new FormData(e.target)),
            );
            e.target.reset();
            load();
          } catch (e) {
            E(e.message);
          }
        }}
      >
        <h3>Add service category</h3>
        <label>
          Name
          <input className="form-control" name="name" required />
        </label>
        <label>
          Description
          <input className="form-control" name="description" />
        </label>
        <button className="primary">Add category</button>
      </form>
      {items.map((c) => (
        <div className="panel my-3" key={c._id}>
          <h4>{c.name}</h4>
          <p>{c.description || "No description"}</p>
          <button
            onClick={async () => {
              try {
                await api("/categories/" + c._id, "PATCH", {
                  active: !c.active,
                });
                load();
              } catch (e) {
                E(e.message);
              }
            }}
          >
            {c.active ? "Active · Disable" : "Disabled · Enable"}
          </button>
        </div>
      ))}
    </>
  );
}
