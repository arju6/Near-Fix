import React, { useState } from "react";
import { getCurrentPositionAsync, reverseGeocode } from "../../utils/location";
import { DEFAULT_SERVICES } from "../../utils/services";
import LocationAutocomplete from "../../components/LocationAutocomplete.jsx";

export default function NewRequestPage({
  session,
  P,
  E,
  query,
  submit,
  services = [],
}) {
  const [location, setLocation] = useState(session?.user?.location || "");
  const [locating, setLocating] = useState(false);
  const [coordinates, setCoordinates] = useState(null);

  const handleUseLocation = async () => {
    setLocating(true);
    try {
      const pos = await getCurrentPositionAsync();
      const addr = await reverseGeocode(pos.latitude, pos.longitude);
      setCoordinates(pos);
      if (addr) setLocation(addr);
    } catch (err) {
      if (E) E(err.message || "Could not detect location.");
    } finally {
      setLocating(false);
    }
  };

  const availableServices = services.length ? services : DEFAULT_SERVICES;
  const defaultService = query || availableServices[0];

  return (
    <form className="panel" onSubmit={(e) => submit(e, "/requests")}>
      <h3>Create a Service Request</h3>
      <p className="form-intro">Tell us what needs attention and we’ll connect you with an available professional.</p>

      <label className="mt-3">
        Service category
        <select
          name="service"
          className="form-select mt-1"
          defaultValue={defaultService}
        >
          {availableServices.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-3">
        Describe the problem
        <textarea
          className="form-control mt-1"
          name="description"
          rows="3"
          placeholder="Briefly describe what needs fixing..."
          required
        />
      </label>

      <label className="mt-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span>Your location</span>
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-decoration-none"
            onClick={handleUseLocation}
            disabled={locating}
          >
            {locating ? "Detecting location…" : "📍 Use my current location"}
          </button>
        </div>
        <LocationAutocomplete
          id="request-location"
          value={location}
          onChange={(nextLocation) => { setLocation(nextLocation); setCoordinates(null); }}
          onSelect={(place) => {
            setLocation(place.label);
            setCoordinates({ latitude: place.latitude, longitude: place.longitude });
          }}
          latitude={coordinates?.latitude}
          longitude={coordinates?.longitude}
          placeholder="Street, area, or city"
          required
        />
      </label>

      <input type="hidden" name="latitude" value={coordinates?.latitude ?? ""} />
      <input type="hidden" name="longitude" value={coordinates?.longitude ?? ""} />

      <label className="urgent-option">
        <input type="checkbox" name="emergency" value="true" />
        <span><strong>This request is urgent</strong><small>Flag it for providers who can respond as soon as possible.</small></span>
      </label>

      <div className="d-flex gap-2 align-items-center mt-4">
        <button type="submit" className="primary">
          Submit request
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => P("Home")}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
