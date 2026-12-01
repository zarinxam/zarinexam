export interface ServiceDetails {
  title: string;
  description: string;
  approach: string[];
  notes: string;
}

export interface ServiceOption {
  id: string;
  label: string;
  sublabel: string;
  price: number;
}

export interface ServiceItem {
  id: string;
  name: string;
  price?: number;
  minPrice?: number;
  maxPrice?: number;
  isRange?: boolean;
  vip?: boolean;
  isNew?: boolean;
  priceText?: string;
  options?: ServiceOption[];
  details: ServiceDetails;
}

export interface ServiceCategory {
  id: number;
  key: string;
  title: string;
  badgeText?: string;
  hasExamDiscount?: boolean;
  items: ServiceItem[];
}

export interface CartItem {
  id: string;
  categoryTitle: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  selectedOptionLabel?: string;
  isRangeItem?: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  university: string;
  department: string;
  position: string;
  bio: string;
  slogan: string;
  imageUrl: string;
  satisfaction: number;
  expertise: number;
  zarinScore: number;
}

export interface UserProfile {
  fullName: string;
  phone: string;
  messengerId: string;
  educationLevel: string;
  major: string;
  city: string;
  bioNotes: string;
  updatedAt?: string;
}

export interface SubmittedOrder {
  trackingCode: string;
  createdAt: string;
  profile: UserProfile;
  items: CartItem[];
  totalPrice: number;
  totalSavings: number;
  orderNotes: string;
  invoiceText: string;
}
