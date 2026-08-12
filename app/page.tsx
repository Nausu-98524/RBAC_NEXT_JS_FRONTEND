'use client'
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user, globalLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!globalLoading) {
      if (user) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [user, globalLoading, router]);

  return null;
}
