"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserProfile, UserRole } from "@/types/user";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";

interface UserFormProps {
  user: UserProfile | null;
  onSaved: () => void;
  onCancel: () => void;
}

export default function UserForm({ user, onSaved, onCancel }: UserFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("reporter");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { db, region } = useSupabase();

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email);
      setRole(user.role);
      setPassword("");
    } else {
      setName("");
      setEmail("");
      setRole("reporter");
      setPassword("");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailToSave = user ? user.email : email;
    if (!db || !emailToSave) {
      setError("Email is required.");
      return;
    }
    setError(null);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await db.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session?.access_token) throw new Error("You must be signed in as an administrator.");

      if (user) {
        // Update existing user
        const { error: updateError } = await db
          .from("users")
          .update({ name, email: emailToSave, role })
          .eq("uid", user.uid);
        if (updateError) throw updateError;
        
        if (password) {
            await updatePassword(user.uid, password, session.access_token);
        }
      } else {
        // Create new user
        if (!password) {
          setError("Password is required for new users.");
          return;
        }
        const response = await fetch('/api/create-user', {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ email: emailToSave, password, name, role, region }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to create user.");
        }
      }
      onSaved();
    } catch (err: any) {
      console.error("Error saving user:", err);
      setError(err.message);
    }
  };

  const updatePassword = async (uid: string, newPass: string, accessToken: string) => {
    const response = await fetch('/api/update-user', {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ uid, password: newPass, region }),
    });

    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update password.");
    }
  }

  const inputStyles = "bg-gray-900 border-gray-600 text-white focus:ring-2 focus:ring-cyan-500";

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={inputStyles}
        />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={!!user}
          className={inputStyles}
        />
      </div>
      <div>
        <Label htmlFor="role">Role</Label>
        <Select
          value={role}
          onValueChange={(value) => setRole(value as UserRole)}
        >
          <SelectTrigger className={inputStyles}>
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700 text-gray-300">
            <SelectItem value="reporter">Reporter</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="password">{user ? "New Password (optional)" : "Password"}</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={user ? "Leave blank to keep current password" : "Enter password"}
          className={inputStyles}
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{user ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  );
}
