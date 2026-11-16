import React, { useEffect, useId, useRef, useState } from "react";

const endpoint =
  import.meta.env.VITE_PHOTON_ENDPOINT || "https://photon.komoot.io/api/";

function formatPlace(properties) {
  const street = [properties.housenumber, properties.street]
    .filter(Boolean)
    .join(" ");
  const parts = [
    properties.name,
    street,
    properties.suburb || properties.district,
    properties.city || properties.town || properties.village,
    properties.state,
    properties.country,
  ].filter(Boolean);
  return [...new Set(parts)].join(", ");
}

export default function LocationAutocomplete({
  id,
  value,
  onChange,
  onSelect,
  onBlur,
  placeholder = "Street, area, or city",
  required = false,
  latitude,
  longitude,
}) {
  const generatedId = useId().replaceAll(":", "");
  const inputId = id || `location-${generatedId}`;
  const listId = `${inputId}-suggestions`;
  const [places, setPlaces] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  useEffect(() => {
    const query = value.trim();
    if (!open || query.length < 3) {
      setPlaces([]);
      setLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      const url = new URL(endpoint);
      url.searchParams.set("q", query);
      url.searchParams.set("limit", "5");
      if (navigator.language) url.searchParams.set("lang", navigator.language.split("-")[0]);
      if (latitude != null && longitude != null) {
        url.searchParams.set("lat", latitude);
        url.searchParams.set("lon", longitude);
        url.searchParams.set("zoom", "10");
      }

      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Location suggestions are unavailable.");
        const data = await response.json();
        const results = (data.features || [])
          .map((feature, index) => {
            const properties = feature.properties || {};
            const [lon, lat] = feature.geometry?.coordinates || [];
            const label = formatPlace(properties) || properties.name || "";
            return label && Number.isFinite(Number(lat)) && Number.isFinite(Number(lon))
              ? { id: `${properties.osm_type || "place"}-${properties.osm_id || index}`, label, latitude: Number(lat), longitude: Number(lon), detail: [properties.type, properties.country].filter(Boolean).join(" · ") }
              : null;
          })
          .filter(Boolean);
        setPlaces(results);
        setActiveIndex(-1);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setPlaces([]);
          setError("Suggestions are unavailable right now. You can still enter the address manually.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 550);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, open, latitude, longitude]);

  const choose = (place) => {
    onChange(place.label);
    onSelect?.(place);
    setOpen(false);
    setPlaces([]);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" && places.length) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % places.length);
    } else if (event.key === "ArrowUp" && places.length) {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? places.length - 1 : index - 1));
    } else if (event.key === "Enter" && open && activeIndex >= 0) {
      event.preventDefault();
      choose(places[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="location-autocomplete">
      <input
        id={inputId}
        className="form-control"
        name="location"
        type="text"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && places.length > 0}
        aria-controls={listId}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(event) => { onChange(event.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={(event) => { onBlur?.(event); setTimeout(() => setOpen(false), 130); }}
        onKeyDown={handleKeyDown}
        required={required}
      />
      {open && value.trim().length >= 3 && (loading || error || places.length > 0) && (
        <div className="location-suggestions" id={listId} role="listbox" aria-label="Address suggestions">
          {loading && <div className="location-suggestion-message" role="status">Searching places…</div>}
          {!loading && error && <div className="location-suggestion-message">{error}</div>}
          {!loading && !error && places.map((place, index) => (
            <button
              type="button"
              role="option"
              aria-selected={activeIndex === index}
              id={`${listId}-${index}`}
              key={place.id}
              className={`location-suggestion ${activeIndex === index ? "is-active" : ""}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(place)}
            >
              <span className="location-pin" aria-hidden="true">⌖</span>
              <span><strong>{place.label}</strong>{place.detail && <small>{place.detail}</small>}</span>
            </button>
          ))}
          {!loading && !error && places.length > 0 && <div className="location-attribution">Place suggestions by OpenStreetMap contributors · Photon</div>}
        </div>
      )}
    </div>
  );
}
