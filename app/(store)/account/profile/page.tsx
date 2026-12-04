import type { Metadata } from "next";
import ProfileForm from "@/components/ProfileForm";
import { requireCustomer } from "@/lib/page-auth";
export const metadata: Metadata = { title: "Personal Details" };
export default async function ProfilePage() {
  const user = await requireCustomer("/account/profile");
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Your details</div>
          <h1>Profile</h1>
          <p>Details used to look after your orders and enquiries.</p>
        </div>
      </div>
      <ProfileForm name={user.name} email={user.email} phone={user.phone} />
    </>
  );
}
