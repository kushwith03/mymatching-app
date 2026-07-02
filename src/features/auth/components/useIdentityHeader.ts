import { useState, useEffect } from "react";
import api from "@/lib/api";

export function useIdentityHeader(user: any, setUser: (user: any) => void) {
  const [loading, setLoading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [editName, setEditName] = useState(user?.display_name || "");
  const [editUsername, setEditUsername] = useState(user?.username || "");
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);

  const getCooldownDays = () => {
    if (!user?.username_changed_at) return 0;
    const lastChanged = new Date(user.username_changed_at);
    const now = new Date();
    const diffDays =
      (now.getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(0, Math.ceil(14 - diffDays));
  };
  const cooldownDays = getCooldownDays();

  useEffect(() => {
    if (isEditingUsername && editUsername !== user?.username) {
      const timer = setTimeout(async () => {
        if (editUsername.length < 3) {
          setUsernameAvailable(null);
          return;
        }
        setIsCheckingUsername(true);
        try {
          const { data } = await api.get(
            `/users/check-username?username=${editUsername}`
          );
          setUsernameAvailable(data.available);
        } catch (error) {
          console.error("Failed to check username availability:", error);
          setUsernameAvailable(null);
        } finally {
          setIsCheckingUsername(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [editUsername, isEditingUsername, user?.username]);

  const handleUpdateIdentity = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch("/users/me", {
        display_name: editName,
        username: editUsername !== user?.username ? editUsername : undefined,
      });
      setUser(data.user);
      setIsEditingName(false);
      setIsEditingUsername(false);
    } catch (err: any) {
      console.error("Failed to update identity:", err);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    isEditingName,
    setIsEditingName,
    isEditingUsername,
    setIsEditingUsername,
    editName,
    setEditName,
    editUsername,
    setEditUsername,
    usernameAvailable,
    isCheckingUsername,
    cooldownDays,
    handleUpdateIdentity,
  };
}
