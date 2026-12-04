"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useCart } from "@/components/CartProvider";

type DeliveryAddress = {
  id?: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};
type SavedAddress = DeliveryAddress & { id: string; label: string };
type CheckoutFields = Omit<DeliveryAddress, "id">;
const emptyFields: CheckoutFields = {
  name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function CheckoutForm({
  customerName,
  customerPhone,
  addresses,
  defaultAddressId,
  taxRate,
  shippingFlatRate,
  freeShippingThreshold,
}: {
  customerName: string;
  customerPhone: string | null;
  addresses: SavedAddress[];
  defaultAddressId: string;
  taxRate: number;
  shippingFlatRate: number;
  freeShippingThreshold: number;
}) {
  const router = useRouter();
  const { items, ready, refreshError, refresh, clear } = useCart();
  const didVerifyBasket = useRef(false);
  useEffect(() => {
    if (!ready || didVerifyBasket.current) return;
    didVerifyBasket.current = true;
    if (items.length > 0) refresh();
  }, [ready, items.length, refresh]);
  const defaultAddress =
    addresses.find((address) => address.id === defaultAddressId) ??
    addresses[0];
  const initialFields: CheckoutFields = defaultAddress
    ? {
        name: defaultAddress.name,
        phone: defaultAddress.phone,
        line1: defaultAddress.line1,
        line2: defaultAddress.line2,
        city: defaultAddress.city,
        state: defaultAddress.state,
        postalCode: defaultAddress.postalCode,
        country: defaultAddress.country,
      }
    : { ...emptyFields, name: customerName, phone: customerPhone ?? "" };
  const [fields, setFields] = useState<CheckoutFields>(initialFields);
  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddress?.id ?? "",
  );
  const [paymentMethod, setPaymentMethod] = useState("CASH_ON_DELIVERY");
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingFlatRate;
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const estimatedTotal = subtotal + shipping + tax;
  const unresolved = items.some((item) => !item.name);

  function updateField(name: keyof CheckoutFields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    if (selectedAddressId) setSelectedAddressId("");
  }
  function selectSavedAddress(id: string) {
    setSelectedAddressId(id);
    const address = addresses.find((entry) => entry.id === id);
    if (address)
      setFields({
        name: address.name,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      });
    else
      setFields({
        ...emptyFields,
        name: customerName,
        phone: customerPhone ?? "",
      });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (items.length === 0) {
      setError("Your basket is empty. Add a piece before continuing.");
      return;
    }
    if (items.length > 50) {
      setError("Please reduce your basket to 50 unique pieces or fewer.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        items: items.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
        shippingAddress: fields,
        paymentMethod,
        ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
      };
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error ||
            "Your order could not be placed. Please review your details and try again.",
        );
      clear();
      router.replace(
        `/account/orders?placed=${encodeURIComponent(result.orderNumber)}`,
      );
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Your order could not be placed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!ready || unresolved)
    return (
      <div className="market-empty checkout-loading">
        <strong>
          {refreshError
            ? "Your basket could not be refreshed."
            : "Refreshing your basket…"}
        </strong>
        <span>
          {refreshError
            ? "Please retry before placing an order."
            : "We are checking current prices and availability."}
        </span>
        {refreshError && (
          <button
            className="btn btn-market-outline"
            type="button"
            onClick={refresh}
          >
            Try again
          </button>
        )}
      </div>
    );
  if (items.length === 0)
    return (
      <div className="checkout-empty">
        <div className="market-empty">
          <strong>There are no pieces in your basket.</strong>
          <span>
            Return to the collection to find the one that feels right.
          </span>
          <Link className="market-underlink" href="/products">
            Browse the collection →
          </Link>
        </div>
      </div>
    );

  return (
    <form className="checkout-layout" onSubmit={submit}>
      <div className="checkout-form-column">
        <section className="checkout-panel">
          <div className="checkout-panel-heading">
            <span className="checkout-step">01</span>
            <div>
              <h2>Delivery details</h2>
              <p>Where should we send your selected piece?</p>
            </div>
          </div>
          {addresses.length > 0 && (
            <div className="field-group">
              <label className="field-label" htmlFor="saved-address">
                Use a saved address
              </label>
              <select
                className="field-select"
                id="saved-address"
                value={selectedAddressId}
                onChange={(event) => selectSavedAddress(event.target.value)}
              >
                <option value="">Enter a different address</option>
                {addresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {address.label} · {address.city}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="checkout-field-grid">
            <div className="field-group">
              <label className="field-label" htmlFor="delivery-name">
                Recipient name
              </label>
              <input
                className="field-input"
                id="delivery-name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
                value={fields.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="delivery-phone">
                Phone
              </label>
              <input
                className="field-input"
                id="delivery-phone"
                autoComplete="tel"
                type="tel"
                required
                minLength={7}
                maxLength={30}
                value={fields.phone}
                onChange={(event) => updateField("phone", event.target.value)}
              />
            </div>
            <div className="field-group field-wide">
              <label className="field-label" htmlFor="delivery-line1">
                Address line 1
              </label>
              <input
                className="field-input"
                id="delivery-line1"
                autoComplete="address-line1"
                required
                minLength={4}
                maxLength={180}
                value={fields.line1}
                onChange={(event) => updateField("line1", event.target.value)}
              />
            </div>
            <div className="field-group field-wide">
              <label className="field-label" htmlFor="delivery-line2">
                Address line 2 <span>(optional)</span>
              </label>
              <input
                className="field-input"
                id="delivery-line2"
                autoComplete="address-line2"
                maxLength={180}
                value={fields.line2}
                onChange={(event) => updateField("line2", event.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="delivery-city">
                City
              </label>
              <input
                className="field-input"
                id="delivery-city"
                autoComplete="address-level2"
                required
                minLength={2}
                maxLength={80}
                value={fields.city}
                onChange={(event) => updateField("city", event.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="delivery-state">
                State / region
              </label>
              <input
                className="field-input"
                id="delivery-state"
                autoComplete="address-level1"
                required
                minLength={2}
                maxLength={80}
                value={fields.state}
                onChange={(event) => updateField("state", event.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="delivery-postal">
                Postal code
              </label>
              <input
                className="field-input"
                id="delivery-postal"
                autoComplete="postal-code"
                required
                minLength={4}
                maxLength={16}
                value={fields.postalCode}
                onChange={(event) =>
                  updateField("postalCode", event.target.value)
                }
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="delivery-country">
                Country
              </label>
              <input
                className="field-input"
                id="delivery-country"
                autoComplete="country-name"
                required
                minLength={2}
                maxLength={80}
                value={fields.country}
                onChange={(event) => updateField("country", event.target.value)}
              />
            </div>
          </div>
        </section>
        <section className="checkout-panel">
          <div className="checkout-panel-heading">
            <span className="checkout-step">02</span>
            <div>
              <h2>Payment preference</h2>
              <p>Choose how you would like to settle your order.</p>
            </div>
          </div>
          <div className="payment-options">
            <label
              className={`payment-option${paymentMethod === "CASH_ON_DELIVERY" ? " selected" : ""}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="CASH_ON_DELIVERY"
                checked={paymentMethod === "CASH_ON_DELIVERY"}
                onChange={(event) => setPaymentMethod(event.target.value)}
              />
              <span>
                <strong>Cash on delivery</strong>
                <small>
                  Our team will confirm delivery and collection details.
                </small>
              </span>
            </label>
            <label
              className={`payment-option${paymentMethod === "BANK_TRANSFER" ? " selected" : ""}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="BANK_TRANSFER"
                checked={paymentMethod === "BANK_TRANSFER"}
                onChange={(event) => setPaymentMethod(event.target.value)}
              />
              <span>
                <strong>Bank transfer</strong>
                <small>
                  Transfer instructions will be shared after we confirm your
                  order.
                </small>
              </span>
            </label>
          </div>
          <div className="checkout-payment-note">
            <ShieldCheck size={15} /> No card details are collected on this
            site.
          </div>
        </section>
        <section className="checkout-panel checkout-coupon">
          <div className="checkout-panel-heading">
            <span className="checkout-step">03</span>
            <div>
              <h2>Offer code</h2>
              <p>If you have a code, enter it here.</p>
            </div>
          </div>
          <div className="checkout-coupon-input">
            <input
              className="field-input"
              aria-label="Offer code"
              value={couponCode}
              onChange={(event) => setCouponCode(event.target.value)}
              maxLength={40}
              placeholder="Offer code (optional)"
            />
            <span>Applied and validated when you place your order.</span>
          </div>
        </section>
      </div>
      <aside className="checkout-summary">
        <div className="eyebrow">Your selection</div>
        <h2>Order summary</h2>
        <div className="checkout-summary-items">
          {items.map((item) => (
            <div className="checkout-summary-item" key={item.productId}>
              <img src={item.imageUrl} alt="" />
              <div>
                <strong>{item.name}</strong>
                <small>
                  Qty {item.quantity} · {formatINR(item.price)} each
                </small>
              </div>
              <span>{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="checkout-summary-line">
          <span>Subtotal</span>
          <strong>{formatINR(subtotal)}</strong>
        </div>
        <div className="checkout-summary-line">
          <span>Shipping</span>
          <strong>
            {shipping === 0 ? "Complimentary" : formatINR(shipping)}
          </strong>
        </div>
        <div className="checkout-summary-line">
          <span>Estimated tax</span>
          <strong>{formatINR(tax)}</strong>
        </div>
        <div className="checkout-summary-total">
          <span>Estimated total</span>
          <strong>{formatINR(estimatedTotal)}</strong>
        </div>
        <p className="checkout-summary-fine">
          Any valid offer code is applied by the order service. Final stock and
          totals are confirmed securely at placement.
        </p>
        <label className="checkout-terms">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
            required
          />
          <span>I confirm the delivery details above are correct.</span>
        </label>
        {error && (
          <p className="form-error checkout-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="btn btn-market-primary checkout-submit"
          type="submit"
          disabled={busy || !accepted}
        >
          {busy ? (
            "Placing your order…"
          ) : (
            <>
              Place order <ArrowRight size={15} />
            </>
          )}
        </button>
        <div className="cart-secure-note">
          <ShieldCheck size={15} /> Customer account · Secure order handling
        </div>
      </aside>
    </form>
  );
}
