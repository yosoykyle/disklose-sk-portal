import type { Metadata } from "next";
import { AdminLoginView } from "@/components/admin/AdminLoginView";

export const metadata: Metadata = {
  title: "SK Admin Sign-In — diSKlose",
  description:
    "Secure Sangguniang Kabataan Administrator sign-in for the diSKlose Transparency Portal.",
};

export default function AdminLoginPage() {
  return <AdminLoginView />;
}
