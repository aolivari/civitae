export type TripStatus = 'planning' | 'upcoming' | 'ongoing' | 'completed';
export type ItineraryCategory = 'flight' | 'lodging' | 'activity' | 'food' | 'transport';

export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  coverImage: string;
  status: TripStatus;
  travelersCount: number;
  travelerType: string;
  budgetTotal: number;
  budgetSpent: number;
  currency: string;
}

export interface ItineraryItem {
  id: string;
  tripId: string;
  dayNumber: number;
  time: string;
  title: string;
  description?: string;
  location?: string;
  category: ItineraryCategory;
  cost?: number;
  iconName?: string;
  completed?: boolean;
}

export interface ExpenseCategory {
  category: string;
  spent: number;
  allocated: number;
  color: string;
  iconName: string;
}

export interface Expense {
  id: string;
  tripId: string;
  description: string;
  category: string;
  amount: number;
  date: string;
  paidBy: string;
}

export interface PackingItem {
  id: string;
  tripId: string;
  name: string;
  category: string;
  packed: boolean;
}
