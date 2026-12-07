export type UserRole = "admin" | "reporter" | "editor" | "viewer"

export interface UserProfile {
  uid: string
  email: string
  name?: string
  role: UserRole
  createdAt?: Date
  lastLogin?: Date
  avatarUrl?: string
  assignedProfiles?: string[]
}

// Ensure the User type is correctly defined and exported.
export type User = UserProfile;
