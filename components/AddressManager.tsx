"use client";

import { FormEvent, useState } from "react";
import { MapPin, Pencil, Plus, Star, Trash2, X } from "lucide-react";

type Address = {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};
const emptyAddress = {
  label: "Home",
  firstName: "",
  lastName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};
export default function AddressManager({
  initialAddresses,
}: {
  initialAddresses: Address[];
}) {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [editing, setEditing] = useState<Address | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function openNew() {
    setEditing(null);
    setFormOpen(true);
    setMessage("");
    setError("");
  }
  function openEdit(address: Address) {
    setEditing(address);
    setFormOpen(true);
    setMessage("");
    setError("");
  }
  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = {
      ...Object.fromEntries(form.entries()),
      isDefault: form.get("isDefault") === "on",
    };
    try {
      const endpoint = editing
        ? `/api/account/addresses/${editing.id}`
        : "/api/account/addresses";
      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Address could not be saved.");
      const saved = result.address as Address;
      setAddresses((current) => {
        const next = editing
          ? current.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...current];
        return saved.isDefault
          ? next.map((entry) => ({
              ...entry,
              isDefault: entry.id === saved.id,
            }))
          : next;
      });
      setMessage(editing ? "Address updated." : "Address added.");
      setFormOpen(false);
      setEditing(null);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Address could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function setDefault(address: Address) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/account/addresses/${address.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ makeDefault: true }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error || "Default address could not be changed.",
        );
      setAddresses((current) =>
        current.map((entry) => ({
          ...entry,
          isDefault: entry.id === address.id,
        })),
      );
      setMessage(`${address.label} is now your default delivery address.`);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Default address could not be changed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeAddress(address: Address) {
    if (!window.confirm(`Remove the ${address.label.toLowerCase()} address?`))
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/account/addresses/${address.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Address could not be removed.");
      setAddresses((current) => {
        const remaining = current.filter((entry) => entry.id !== address.id);
        if (result.replacementDefaultId)
          return remaining.map((entry) => ({
            ...entry,
            isDefault: entry.id === result.replacementDefaultId,
          }));
        return remaining;
      });
      setMessage("Address removed.");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Address could not be removed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="address-manager">
      <div className="address-manager-heading">
        <div>
          <h2>Saved addresses</h2>
          <p>Keep the places you would like your finds delivered.</p>
        </div>
        <button className="btn" type="button" onClick={openNew} disabled={busy}>
          <Plus size={14} /> Add address
        </button>
      </div>
      {(message || error) && (
        <p
          className={
            error
              ? "form-error address-feedback"
              : "form-success address-feedback"
          }
          role={error ? "alert" : "status"}
        >
          {error || message}
        </p>
      )}
      {formOpen && (
        <form
          className="panel address-editor"
          key={editing?.id ?? "new-address"}
          onSubmit={submit}
        >
          <div className="address-editor-heading">
            <div>
              <div className="eyebrow">
                {editing ? "Update an address" : "A new destination"}
              </div>
              <h3>{editing ? "Edit saved address" : "Add a saved address"}</h3>
            </div>
            <button
              className="address-close"
              type="button"
              aria-label="Close address form"
              onClick={closeForm}
            >
              <X size={17} />
            </button>
          </div>
          <div className="address-fields">
            <div className="field-group">
              <label className="field-label" htmlFor="address-label">
                Label
              </label>
              <input
                className="field-input"
                id="address-label"
                name="label"
                required
                minLength={2}
                maxLength={40}
                defaultValue={editing?.label ?? emptyAddress.label}
                placeholder="Home, Studio…"
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-phone">
                Phone
              </label>
              <input
                className="field-input"
                id="address-phone"
                name="phone"
                type="tel"
                required
                minLength={7}
                maxLength={30}
                autoComplete="tel"
                defaultValue={editing?.phone ?? ""}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-first">
                First name
              </label>
              <input
                className="field-input"
                id="address-first"
                name="firstName"
                required
                minLength={1}
                maxLength={60}
                autoComplete="given-name"
                defaultValue={editing?.firstName ?? ""}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-last">
                Last name
              </label>
              <input
                className="field-input"
                id="address-last"
                name="lastName"
                required
                minLength={1}
                maxLength={60}
                autoComplete="family-name"
                defaultValue={editing?.lastName ?? ""}
              />
            </div>
            <div className="field-group field-wide">
              <label className="field-label" htmlFor="address-line1">
                Address line 1
              </label>
              <input
                className="field-input"
                id="address-line1"
                name="line1"
                required
                minLength={4}
                maxLength={180}
                autoComplete="address-line1"
                defaultValue={editing?.line1 ?? ""}
              />
            </div>
            <div className="field-group field-wide">
              <label className="field-label" htmlFor="address-line2">
                Address line 2 <span>(optional)</span>
              </label>
              <input
                className="field-input"
                id="address-line2"
                name="line2"
                maxLength={180}
                autoComplete="address-line2"
                defaultValue={editing?.line2 ?? ""}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-city">
                City
              </label>
              <input
                className="field-input"
                id="address-city"
                name="city"
                required
                minLength={2}
                maxLength={80}
                autoComplete="address-level2"
                defaultValue={editing?.city ?? ""}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-state">
                State / region
              </label>
              <input
                className="field-input"
                id="address-state"
                name="state"
                required
                minLength={2}
                maxLength={80}
                autoComplete="address-level1"
                defaultValue={editing?.state ?? ""}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-postal">
                Postal code
              </label>
              <input
                className="field-input"
                id="address-postal"
                name="postalCode"
                required
                minLength={4}
                maxLength={16}
                autoComplete="postal-code"
                defaultValue={editing?.postalCode ?? ""}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="address-country">
                Country
              </label>
              <input
                className="field-input"
                id="address-country"
                name="country"
                required
                minLength={2}
                maxLength={80}
                autoComplete="country-name"
                defaultValue={editing?.country ?? emptyAddress.country}
              />
            </div>
          </div>
          <label className="address-default-check">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={editing?.isDefault ?? addresses.length === 0}
            />{" "}
            Use as my default delivery address
          </label>
          <div className="address-editor-actions">
            <button className="btn" disabled={busy} type="submit">
              {busy ? "Saving…" : editing ? "Save changes" : "Save address"}
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={closeForm}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {addresses.length === 0 && !formOpen ? (
        <div className="market-empty address-empty">
          <MapPin size={20} />
          <strong>No saved addresses yet.</strong>
          <span>Add an address to make checkout a little easier.</span>
        </div>
      ) : (
        <div className="saved-address-grid">
          {addresses.map((address) => (
            <article
              className={`saved-address-card${address.isDefault ? " is-default" : ""}`}
              key={address.id}
            >
              <div className="saved-address-top">
                <span className="saved-address-label">
                  <MapPin size={15} /> {address.label}
                </span>
                {address.isDefault && (
                  <span className="default-address-badge">
                    <Star size={11} fill="currentColor" /> Default
                  </span>
                )}
              </div>
              <strong>
                {address.firstName} {address.lastName}
              </strong>
              <p>
                {address.line1}
                {address.line2 && (
                  <>
                    <br />
                    {address.line2}
                  </>
                )}
                <br />
                {address.city}, {address.state} {address.postalCode}
                <br />
                {address.country}
              </p>
              <small>{address.phone}</small>
              <div className="saved-address-actions">
                <button
                  type="button"
                  onClick={() => openEdit(address)}
                  disabled={busy}
                >
                  <Pencil size={13} /> Edit
                </button>
                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefault(address)}
                    disabled={busy}
                  >
                    <Star size={13} /> Make default
                  </button>
                )}
                <button
                  type="button"
                  className="remove-address-button"
                  onClick={() => removeAddress(address)}
                  disabled={busy}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
