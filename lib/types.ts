export type User = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  age: number;
  gender: string;
  interested_in: string;
  city: string;
  area: string;
  bio: string;
  prompts: string;
  intent: string;
  photo: string;
  verified: number;
  verification_status: "unverified" | "pending" | "verified";
  ph_verified: number;
  role: "user" | "admin";
  premium: number;
  suspended: number;
  safety_prefs: string;
  created_at: string;
};

export type PublicUser = Omit<User, "password_hash" | "email">;

export type Plan = {
  id: string;
  host_id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  area: string;
  city: string;
  starts_at: string;
  budget: number;
  group_size: number;
  is_public: number;
  status: "open" | "matched" | "completed";
  created_at: string;
};

export type PlanWithHost = Plan & {
  host_name: string;
  host_photo: string;
  host_verified: number;
  host_ph_verified: number;
  host_age: number;
  host_area: string;
  request_id?: string | null;
  request_status?: "pending" | "accepted" | "declined" | null;
  conversation_id?: string | null;
};

export type PlanRequest = {
  id: string;
  plan_id: string;
  requester_id: string;
  note: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  plan_title?: string;
  plan_starts_at?: string;
  plan_venue?: string;
  requester_name?: string;
  requester_age?: number;
  requester_photo?: string;
  requester_verified?: number;
  host_name?: string;
  host_photo?: string;
};

export type Conversation = {
  id: string;
  plan_id: string;
  host_id: string;
  guest_id: string;
  created_at: string;
  plan_title?: string;
  plan_venue?: string;
  plan_starts_at?: string;
  other_id?: string;
  other_name?: string;
  other_photo?: string;
  other_verified?: number;
  last_message?: string;
  last_message_at?: string;
  date_id?: string | null;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  sender_name?: string;
};

export type DateRecord = {
  id: string;
  conversation_id: string;
  plan_id: string;
  host_id: string;
  guest_id: string;
  venue: string;
  starts_at: string;
  host_confirmed: number;
  guest_confirmed: number;
  guardian_name: string;
  guardian_contact: string;
  guardian_token: string;
  safety_complete: number;
  checkin: "not_started" | "arrived" | "safe";
  host_meet_again: number | null;
  guest_meet_again: number | null;
  created_at: string;
};

export type Report = {
  id: string;
  reporter_id: string;
  reported_user_id: string;
  plan_id: string | null;
  reason: string;
  details: string;
  status: "open" | "resolved";
  created_at: string;
  reporter_name?: string;
  reported_name?: string;
  plan_title?: string;
};

export type SeedUser = Omit<User, "password_hash" | "created_at"> & {
  password: string;
};
