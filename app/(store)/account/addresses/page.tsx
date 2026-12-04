import type { Metadata } from "next";
import AddressManager from "@/components/AddressManager";
import { requireCustomer } from "@/lib/page-auth";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Saved Addresses" };
export default async function AddressesPage() {
  const user = await requireCustomer("/account/addresses");
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      label: true,
      firstName: true,
      lastName: true,
      phone: true,
      line1: true,
      line2: true,
      city: true,
      state: true,
      postalCode: true,
      country: true,
      isDefault: true,
    },
  });

  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Thoughtful delivery</div>
          <h1>Addresses</h1>
          <p>Manage saved destinations for future orders.</p>
        </div>
      </div>
      <AddressManager initialAddresses={addresses} />
    </>
  );
}
