export type Listing = {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  description: string | null;
  address: string;
  lat: number;
  lng: number;
  event_start: string;
  event_end: string | null;
  category: "yard" | "flea" | "festival" | "foodtruck";
  tags: string[];
  photos: string[];
  plan: string;
  paid: boolean;
  expires_at: string | null;
  ai_items: string[];
  going_count: number;
  created_at: string;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  referral_code: string;
  referred_by: string | null;
};
