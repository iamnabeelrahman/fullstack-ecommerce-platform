import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CheckoutForm from "@/components/CheckoutForm";
import { requireCustomer } from "@/lib/page-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Secure Checkout", robots: { index: false, follow: false } };
export default async function CheckoutPage() {
  const user = await requireCustomer("/checkout");
  const [addresses, settings] = await Promise.all([
    prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }] }),
    prisma.setting.findMany({ where: { key: { in: ["store.tax.defaultRate", "store.shipping.freeThreshold", "store.shipping.flatRate"] } }, select: { key: true, value: true } }),
  ]);
  const values = new Map(settings.map((setting) => [setting.key, setting.value]));
  const numericSetting = (key: string, fallback: number, min: number, max: number) => {
    const value = values.get(key);
    return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : fallback;
  };
  const savedAddresses = addresses.map((address) => ({
    id: address.id,
    label: address.label,
    name: `${address.firstName} ${address.lastName}`.trim(),
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 ?? "",
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
  }));
  const defaultAddressId = addresses.find((address) => address.isDefault)?.id ?? "";
  return <main className="checkout-page"><div className="checkout-page-heading"><Link className="product-breadcrumb-link" href="/cart"><ArrowLeft size={13} /> Return to your basket</Link><div className="eyebrow">Secure checkout · Signed in as {user.name}</div><h1>Almost home.</h1><p>Confirm your basket and delivery details before placing your order.</p></div><CheckoutForm customerName={user.name} customerPhone={user.phone} addresses={savedAddresses} defaultAddressId={defaultAddressId} taxRate={numericSetting("store.tax.defaultRate", 0.05, 0, 1)} freeShippingThreshold={numericSetting("store.shipping.freeThreshold", 50000, 0, 100000000)} shippingFlatRate={numericSetting("store.shipping.flatRate", 650, 0, 1000000)} /></main>;
}
