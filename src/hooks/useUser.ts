"use client";

import { useState, useEffect } from "react";
import { User } from "@/lib/types";
import { getUser, saveUser, clearUser } from "@/lib/storage";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getUser());
    setLoading(false);
  }, []);

  const login = (name: string, age: number) => {
    const newUser: User = { name, age, createdAt: new Date().toISOString() };
    saveUser(newUser);
    setUser(newUser);
  };

  const logout = () => {
    clearUser();
    setUser(null);
  };

  return { user, loading, login, logout };
}
