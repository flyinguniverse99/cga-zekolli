export interface GoogleProfile {
  id: string;
  name: string;
  photo?: string;
  rating: number;
  reviewCount: number;
  googleId?: string;
  googleEmail?: string;
  clientEmail?: string;
  googleDisplayName?: string;
  profileImage?: string; // included for backward compatibility
}
