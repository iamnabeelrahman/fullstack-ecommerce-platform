import { getCurrentUser } from "@/lib/auth";
import CartPageClient from "@/components/CartPageClient";
export default async function CartPage() {
  const user = await getCurrentUser();
  const customer = user?.role.code === "CUSTOMER" ? { name: user.name, phone: user.phone } : null;
  return <main className="store-container"><div className="page-heading"><div className="heading-copy"><div className="eyebrow">Aurelia basket</div><h1>Your considered finds.</h1><p>Review your selection and delivery details before placing an order.</p></div></div><CartPageClient customer={customer} /></main>;
}
