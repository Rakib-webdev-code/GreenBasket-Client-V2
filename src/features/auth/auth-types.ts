export interface AuthUser {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  role: "admin" | "store_manager" | "customer";
  managerApprovalStatus?: "pending" | "approved" | "rejected";
  accountStatus: "active" | "deactivated";
  authProvider: "credentials" | "google";
  emailVerified: boolean;
}

export interface AuthPayload {
  user: AuthUser;
}
