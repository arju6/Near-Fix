import React, { useState } from "react";
import { getCurrentPositionAsync, reverseGeocode } from "../../utils/location";
import { DEFAULT_SERVICES } from "../../utils/services";
import LocationAutocomplete from "../../components/LocationAutocomplete.jsx";

export default function ProfilePage({ session, save, submit, field, services = [], E }) {
  const user = session?.user;
  const isProvider = user?.role === "provider";
  const availableServices = services.length ? services : DEFAULT_SERVICES;
  const [address, setAddress] = useState(user?.location || "");
  const [coordinates, setCoordinates] = useState(
    user?.latitude != null && user?.longitude != null
      ? { latitude: user.latitude, longitude: user.longitude }
      : null,
  );
  const [locating, setLocating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const displayName = user?.name || "Your account";
  const accountType = isProvider ? "Service provider" : user?.role === "admin" ? "Administrator" : "Customer";

  const handleDetectLocation = async () => {
    setLocating(true);
    setSaved(false);
    try {
      const pos = await getCurrentPositionAsync();
      const addr = await reverseGeocode(pos.latitude, pos.longitude);
      setCoordinates(pos);
      if (addr) setAddress(addr);
    } catch (err) {
      if (E) E(err.message || "Could not detect location.");
    } finally {
      setLocating(false);
    }
  };

  const handleSave = async (event) => {
    const success = await submit(event, "/profile", "PATCH");
    if (success) {
      setSaved(true);
      setEditing(false);
    }
  };

  const cancelEdit = () => {
    setAddress(user?.location || "");
    setCoordinates(
      user?.latitude != null && user?.longitude != null
        ? { latitude: user.latitude, longitude: user.longitude }
        : null,
    );
    setSaved(false);
    setEditing(false);
  };

  return (
    <div className="profile-layout">
      <aside className="profile-summary">
        <div className="profile-summary-top">
          <span className="profile-avatar" aria-hidden="true">{displayName.trim().charAt(0).toUpperCase()}</span>
          <span className="profile-account-type">{accountType}</span>
        </div>
        <h2>{displayName}</h2>
        <p className="profile-email">{user?.email || "Account details"}</p>
        <div className="profile-divider" />
        <div className="profile-summary-details">
          <div><span>ACCOUNT TYPE</span><strong>{accountType}</strong></div>
          {isProvider && <div><span>VERIFICATION</span><strong>{user?.verified ? "Verified professional" : "Under review"}</strong></div>}
          {isProvider && <div><span>SERVICE</span><strong>{user?.service || "Choose your service"}</strong></div>}
        </div>
        {isProvider && (
          <div className={`profile-verification ${user?.verified ? "is-verified" : "is-pending"}`}>
            <span>{user?.verified ? "✓" : "i"}</span>
            <p>{user?.verified ? "Your professional profile is verified." : "Your profile is awaiting administrator verification."}</p>
          </div>
        )}
        <p className="profile-member-note">Keep your contact details up to date so we can coordinate your service requests.</p>
        {user?.role === "user" && <button type="button" className="profile-summary-signout" onClick={() => save(null)}>Sign out</button>}
      </aside>

      <section className="panel profile-form">
        <div className="profile-form-heading">
          <div><span className="profile-eyebrow">ACCOUNT SETTINGS</span><h2>{editing ? "Edit profile" : "Profile details"}</h2></div>
          {!editing && <button type="button" className="primary" onClick={() => { setSaved(false); setEditing(true); }}>Edit profile <span aria-hidden="true">→</span></button>}
        </div>

        {saved && <p className="profile-saved-message" role="status"><span aria-hidden="true">✓</span> Changes saved successfully.</p>}

        {!editing ? (
          <div className="profile-readonly">
            <section className="profile-section">
              <div className="profile-section-heading"><span>01</span><div><h3>Personal details</h3><p>Your account contact information and service location.</p></div></div>
              <div className="profile-detail-grid">
                <div><span>FULL NAME</span><strong>{user?.name || "Not provided"}</strong></div>
                <div><span>PHONE NUMBER</span><strong>{user?.phone || "Not provided"}</strong></div>
                <div className="profile-detail-wide"><span>SERVICE LOCATION</span><strong>{user?.location || "Not provided"}</strong></div>
              </div>
            </section>
            {isProvider && (
              <section className="profile-section">
                <div className="profile-section-heading"><span>02</span><div><h3>Professional details</h3><p>Your service profile and availability.</p></div></div>
                <div className="profile-detail-grid">
                  <div><span>SERVICE CATEGORY</span><strong>{user?.service || "Not provided"}</strong></div>
                  <div><span>AVAILABILITY</span><strong className={user?.available ? "profile-available" : ""}>{user?.available ? "Available for requests" : "Currently unavailable"}</strong></div>
                  <div><span>EXPERIENCE</span><strong>{user?.experience ? `${user.experience} years` : "Not provided"}</strong></div>
                  <div><span>WORKING HOURS</span><strong>{user?.hours || "Not provided"}</strong></div>
                  <div className="profile-detail-wide"><span>ABOUT YOUR SERVICE</span><strong>{user?.about || "Not provided"}</strong></div>
                </div>
              </section>
            )}
          </div>
        ) : (
          <form className="profile-edit-form" onSubmit={handleSave} onChange={() => setSaved(false)}>
            <section className="profile-section">
              <div className="profile-section-heading"><span>01</span><div><h3>Personal details</h3><p>How we identify and contact you.</p></div></div>
              <div className="profile-fields">
                {field("name", "Full name", "text", user?.name)}
                {field("phone", "Phone number", "tel", user?.phone)}
              </div>
              <div className="profile-location-field">
                <div className="profile-label-row">
                  <label htmlFor="profile-location">Service location</label>
                  <button type="button" className="profile-location-action" onClick={handleDetectLocation} disabled={locating}>
                    {locating ? "Detecting location…" : "Use current location"}
                  </button>
                </div>
                <LocationAutocomplete
                  id="profile-location"
                  value={address}
                  onChange={(nextAddress) => { setAddress(nextAddress); setCoordinates(null); setSaved(false); }}
                  onSelect={(place) => { setAddress(place.label); setCoordinates({ latitude: place.latitude, longitude: place.longitude }); }}
                  placeholder="Street, area, or city"
                  required
                  latitude={coordinates?.latitude}
                  longitude={coordinates?.longitude}
                />
                <input type="hidden" name="latitude" value={coordinates?.latitude ?? ""} />
                <input type="hidden" name="longitude" value={coordinates?.longitude ?? ""} />
                <small>This helps match you with nearby service professionals.</small>
              </div>
            </section>

            {isProvider && (
              <section className="profile-section">
                <div className="profile-section-heading"><span>02</span><div><h3>Professional details</h3><p>Manage your service, availability, and experience.</p></div></div>
                <div className="profile-fields">
                  <label>Service category<select className="form-select" name="service" defaultValue={user?.service || availableServices[0]}>{availableServices.map((service) => <option key={service} value={service}>{service}</option>)}</select></label>
                  <label>Availability<select className="form-select" name="available" defaultValue={String(user?.available)}><option value="true">Available for requests</option><option value="false">Currently unavailable</option></select></label>
                  {field("experience", "Years of experience", "number", user?.experience)}
                  {field("hours", "Working hours", "text", user?.hours)}
                  <div className="profile-field-wide">{field("about", "About your service", "text", user?.about)}</div>
                </div>
              </section>
            )}

            <div className="profile-form-footer">
              <p>Your profile information is only used to support NEAR-Fix services.</p>
              <div className="profile-actions">
                <button type="button" className="btn btn-outline-secondary" onClick={cancelEdit}>Cancel</button>
                <button type="submit" className="primary">Save changes <span aria-hidden="true">→</span></button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
