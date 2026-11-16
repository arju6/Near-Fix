import React from "react";

export default function Preloader() {
  return (
    <div className="nf-preloader" role="status" aria-label="Loading NEAR-Fix">
      <div className="nf-preloader-brand" aria-hidden="true">
        <span>NF</span>
        <strong>NEAR-<br />FIX</strong>
      </div>
      <span className="visually-hidden">Loading NEAR-Fix</span>
    </div>
  );
}
