import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Al Sadiq Donor Management & Accounts Handling System" },
      { name: "description", content: "Cloud-based donor management and accounts handling system for Al Sadiq Welfare Trust." },
    ],
  }),
  component: Index,
});

function Index() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? "/dashboard" : "/login"} />;
}
