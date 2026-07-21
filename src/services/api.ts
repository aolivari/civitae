import { Trip, ItineraryItem, ExpenseCategory, Expense, PackingItem } from '../types';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  INITIAL_TRIPS,
  INITIAL_ITINERARY,
  INITIAL_EXPENSE_CATEGORIES,
  INITIAL_EXPENSES,
  INITIAL_PACKING
} from './mockData';

const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const getStored = <T>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

const setStored = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving to localStorage', e);
  }
};

// Helper: Ensure a valid UUID trip_id exists for Supabase FK constraints
const ensureRealTripId = async (tripId: string, userId: string): Promise<string> => {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId);
  if (isUuid) return tripId;

  // Query user's latest trip in Supabase
  const { data: userTrips } = await supabase
    .from('trips')
    .select('id')
    .order('created_at', { ascending: false })
    .limit(1);

  if (userTrips && userTrips.length > 0) {
    return userTrips[0].id;
  }

  // Create a default initial trip for the user if none exists
  const newTripPayload = {
    user_id: userId,
    title: 'Escapada a Positano',
    destination: 'Positano, Italia',
    start_date: '15 de Mayo',
    end_date: '22 de Mayo, 2026',
    days_count: 7,
    cover_image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    travelers_count: 2,
    traveler_type: 'Pareja',
    budget_total: 3400,
    budget_spent: 0,
    currency: '€',
  };

  const { data: createdTrip } = await supabase.from('trips').insert(newTripPayload).select().single();
  return createdTrip ? createdTrip.id : tripId;
};

// --- TRIPS API ---
export const fetchTrips = async (): Promise<Trip[]> => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        // Fetch costs from itinerary_items and expenses to sum budgetSpent
        const { data: itinData } = await supabase.from('itinerary_items').select('trip_id, cost');
        const { data: expData } = await supabase.from('expenses').select('trip_id, amount');

        const spentMap: Record<string, number> = {};

        (itinData || []).forEach((item: any) => {
          if (item.trip_id && item.cost) {
            spentMap[item.trip_id] = (spentMap[item.trip_id] || 0) + Number(item.cost);
          }
        });

        (expData || []).forEach((exp: any) => {
          if (exp.trip_id && exp.amount) {
            spentMap[exp.trip_id] = (spentMap[exp.trip_id] || 0) + Number(exp.amount);
          }
        });

        return data.map((t: any) => ({
          id: t.id,
          title: t.title,
          destination: t.destination,
          startDate: t.start_date,
          endDate: t.end_date,
          daysCount: t.days_count,
          coverImage: t.cover_image,
          status: t.status,
          travelersCount: t.travelers_count,
          travelerType: t.traveler_type,
          budgetTotal: Number(t.budget_total),
          budgetSpent: spentMap[t.id] ?? Number(t.budget_spent) ?? 0,
          currency: t.currency,
        }));
      }
    } catch (e) {
      console.warn('Supabase fetchTrips error:', e);
    }
    return [];
  }

  await delay();
  const trips = getStored('vacavibes_trips', INITIAL_TRIPS);
  const itinerary = getStored('vacavibes_itinerary', INITIAL_ITINERARY);
  const expenses = getStored('vacavibes_expenses', INITIAL_EXPENSES);

  return trips.map((t) => {
    const itinSpent = itinerary.filter((i) => i.tripId === t.id).reduce((sum, i) => sum + (i.cost || 0), 0);
    const expSpent = expenses.filter((e) => e.tripId === t.id).reduce((sum, e) => sum + (e.amount || 0), 0);
    return {
      ...t,
      budgetSpent: itinSpent + expSpent,
    };
  });
};

export const fetchTripById = async (id: string): Promise<Trip | undefined> => {
  const trips = await fetchTrips();
  return trips.find((t) => t.id === id) || trips[0];
};

export const createTrip = async (newTrip: Omit<Trip, 'id' | 'budgetSpent'>): Promise<Trip> => {
  if (isSupabaseConfigured) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (user) {
      const payload = {
        user_id: user.id,
        title: newTrip.title,
        destination: newTrip.destination,
        start_date: newTrip.startDate,
        end_date: newTrip.endDate,
        days_count: newTrip.daysCount,
        cover_image: newTrip.coverImage,
        status: newTrip.status,
        travelers_count: newTrip.travelersCount,
        traveler_type: newTrip.travelerType,
        budget_total: newTrip.budgetTotal,
        budget_spent: 0,
        currency: newTrip.currency,
      };

      const { data, error } = await supabase.from('trips').insert(payload).select().single();
      if (error) {
        throw new Error(error.message);
      }
      if (data) {
        return {
          id: data.id,
          title: data.title,
          destination: data.destination,
          startDate: data.start_date,
          endDate: data.end_date,
          daysCount: data.days_count,
          coverImage: data.cover_image,
          status: data.status,
          travelersCount: data.travelers_count,
          travelerType: data.traveler_type,
          budgetTotal: Number(data.budget_total),
          budgetSpent: Number(data.budget_spent),
          currency: data.currency,
        };
      }
    } else {
      throw new Error('Debes iniciar sesión para crear un viaje.');
    }
  }

  await delay(400);
  const trips = getStored('vacavibes_trips', INITIAL_TRIPS);
  const created: Trip = {
    ...newTrip,
    id: `trip-${Date.now()}`,
    budgetSpent: 0,
  };
  const updated = [created, ...trips];
  setStored('vacavibes_trips', updated);
  return created;
};

export const updateTrip = async (trip: Trip): Promise<Trip> => {
  if (isSupabaseConfigured) {
    const payload = {
      title: trip.title,
      destination: trip.destination,
      start_date: trip.startDate,
      end_date: trip.endDate,
      days_count: trip.daysCount,
      cover_image: trip.coverImage,
      status: trip.status,
      travelers_count: trip.travelersCount,
      traveler_type: trip.travelerType,
      budget_total: trip.budgetTotal,
      currency: trip.currency,
    };

    const { data, error } = await supabase
      .from('trips')
      .update(payload)
      .eq('id', trip.id)
      .select()
      .single();

    if (!error && data) {
      return {
        id: data.id,
        title: data.title,
        destination: data.destination,
        startDate: data.start_date,
        endDate: data.end_date,
        daysCount: data.days_count,
        coverImage: data.cover_image,
        status: data.status,
        travelersCount: data.travelers_count,
        travelerType: data.traveler_type,
        budgetTotal: Number(data.budget_total),
        budgetSpent: Number(data.budget_spent),
        currency: data.currency,
      };
    }
  }

  await delay(200);
  const trips = getStored('vacavibes_trips', INITIAL_TRIPS);
  const updated = trips.map((t) => (t.id === trip.id ? trip : t));
  setStored('vacavibes_trips', updated);
  return trip;
};

export const deleteTrip = async (tripId: string): Promise<void> => {
  if (isSupabaseConfigured) {
    await supabase.from('trips').delete().eq('id', tripId);
    return;
  }
  await delay(200);
  const trips = getStored('vacavibes_trips', INITIAL_TRIPS);
  const updated = trips.filter((t) => t.id !== tripId);
  setStored('vacavibes_trips', updated);
};

// --- ITINERARY API ---
export const fetchItinerary = async (tripId: string): Promise<ItineraryItem[]> => {
  if (isSupabaseConfigured) {
    try {
      const query = supabase
        .from('itinerary_items')
        .select('*')
        .order('created_at', { ascending: true });

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId);
      if (isUuid) {
        query.eq('trip_id', tripId);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data.map((item: any) => ({
          id: item.id,
          tripId: item.trip_id,
          dayNumber: item.day_number,
          time: item.time,
          title: item.title,
          description: item.description,
          location: item.location,
          category: item.category,
          cost: Number(item.cost),
          completed: item.completed,
        }));
      }
    } catch (e) {
      console.warn('Supabase fetchItinerary error:', e);
    }
    return [];
  }

  await delay();
  const items = getStored('vacavibes_itinerary', INITIAL_ITINERARY);
  return items.filter((item) => item.tripId === tripId || !item.tripId);
};

export const toggleItineraryItem = async (itemId: string): Promise<ItineraryItem[]> => {
  if (isSupabaseConfigured) {
    try {
      const { data: item } = await supabase.from('itinerary_items').select('completed, trip_id').eq('id', itemId).single();
      if (item) {
        await supabase.from('itinerary_items').update({ completed: !item.completed }).eq('id', itemId);
        return fetchItinerary(item.trip_id);
      }
    } catch (e) {
      console.warn('Supabase toggleItineraryItem error:', e);
    }
  }

  await delay(150);
  const items = getStored('vacavibes_itinerary', INITIAL_ITINERARY);
  const updated = items.map((item) =>
    item.id === itemId ? { ...item, completed: !item.completed } : item
  );
  setStored('vacavibes_itinerary', updated);
  return updated;
};

export const addItineraryItem = async (item: Omit<ItineraryItem, 'id'>): Promise<ItineraryItem> => {
  if (isSupabaseConfigured) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (user) {
      const validTripId = await ensureRealTripId(item.tripId, user.id);

      const payload = {
        trip_id: validTripId,
        user_id: user.id,
        day_number: item.dayNumber,
        time: item.time,
        title: item.title,
        description: item.description,
        location: item.location,
        category: item.category,
        cost: item.cost,
        completed: false,
      };

      const { data, error } = await supabase.from('itinerary_items').insert(payload).select().single();
      if (error) throw new Error(error.message);
      if (data) {
        return {
          id: data.id,
          tripId: data.trip_id,
          dayNumber: data.day_number,
          time: data.time,
          title: data.title,
          description: data.description,
          location: data.location,
          category: data.category,
          cost: Number(data.cost),
          completed: data.completed,
        };
      }
    } else {
      throw new Error('Debes iniciar sesión para añadir actividades.');
    }
  }

  await delay(300);
  const items = getStored('vacavibes_itinerary', INITIAL_ITINERARY);
  const created: ItineraryItem = { ...item, id: `itin-${Date.now()}` };
  const updated = [...items, created];
  setStored('vacavibes_itinerary', updated);
  return created;
};

export const updateItineraryItem = async (item: ItineraryItem): Promise<ItineraryItem> => {
  if (isSupabaseConfigured) {
    const payload = {
      day_number: item.dayNumber,
      time: item.time,
      title: item.title,
      description: item.description,
      location: item.location,
      category: item.category,
      cost: item.cost,
    };
    const { data, error } = await supabase
      .from('itinerary_items')
      .update(payload)
      .eq('id', item.id)
      .select()
      .single();

    if (!error && data) {
      return {
        id: data.id,
        tripId: data.trip_id,
        dayNumber: data.day_number,
        time: data.time,
        title: data.title,
        description: data.description,
        location: data.location,
        category: data.category,
        cost: Number(data.cost),
        completed: data.completed,
      };
    }
  }

  await delay(200);
  const items = getStored('vacavibes_itinerary', INITIAL_ITINERARY);
  const updated = items.map((i) => (i.id === item.id ? item : i));
  setStored('vacavibes_itinerary', updated);
  return item;
};

export const deleteItineraryItem = async (itemId: string): Promise<void> => {
  if (isSupabaseConfigured) {
    await supabase.from('itinerary_items').delete().eq('id', itemId);
    return;
  }
  await delay(200);
  const items = getStored('vacavibes_itinerary', INITIAL_ITINERARY);
  const updated = items.filter((i) => i.id !== itemId);
  setStored('vacavibes_itinerary', updated);
};

// --- EXPENSES API ---
export const fetchExpenses = async (tripId: string): Promise<{ categories: ExpenseCategory[]; expenses: Expense[] }> => {
  if (isSupabaseConfigured) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId);

      const expQuery = supabase.from('expenses').select('*').order('created_at', { ascending: false });
      const itinQuery = supabase.from('itinerary_items').select('*');

      if (isUuid) {
        expQuery.eq('trip_id', tripId);
        itinQuery.eq('trip_id', tripId);
      }

      const { data: expData } = await expQuery;
      const { data: itinData } = await itinQuery;

      const itineraryItems = itinData || [];

      // Map itinerary items with cost into transaction list
      const itinExpenses: Expense[] = itineraryItems
        .filter((i: any) => Number(i.cost) > 0)
        .map((i: any) => {
          let catName = 'Excursiones & Experiencias';
          if (i.category === 'flight' || i.category === 'transport') catName = 'Vuelos & Transporte';
          else if (i.category === 'lodging') catName = 'Alojamiento';
          else if (i.category === 'food') catName = 'Gastronomía & Restaurantes';

          return {
            id: `itin-exp-${i.id}`,
            tripId: i.trip_id,
            description: `${i.title} (Itinerario)`,
            category: catName,
            amount: Number(i.cost),
            date: `Día ${i.day_number}`,
            paidBy: 'Itinerario',
          };
        });

      const expensesFormatted: Expense[] = [
        ...itinExpenses,
        ...(expData || []).map((exp: any) => ({
          id: exp.id,
          tripId: exp.trip_id,
          description: exp.description,
          category: exp.category,
          amount: Number(exp.amount),
          date: exp.date,
          paidBy: exp.paid_by,
        })),
      ];

      const categories: ExpenseCategory[] = INITIAL_EXPENSE_CATEGORIES.map((cat) => {
        const spent = expensesFormatted
          .filter((e) => e.category === cat.category)
          .reduce((sum, e) => sum + e.amount, 0);

        return { ...cat, spent };
      });

      return { categories, expenses: expensesFormatted };
    } catch (e) {
      console.warn('Supabase fetchExpenses error:', e);
    }
    return { categories: INITIAL_EXPENSE_CATEGORIES, expenses: [] };
  }

  await delay();
  const categories = getStored('vacavibes_expense_categories', INITIAL_EXPENSE_CATEGORIES);
  const expenses = getStored('vacavibes_expenses', INITIAL_EXPENSES);
  return { categories, expenses };
};

export const addExpense = async (expense: Omit<Expense, 'id'>): Promise<Expense> => {
  if (isSupabaseConfigured) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (user) {
      const validTripId = await ensureRealTripId(expense.tripId, user.id);

      const payload = {
        trip_id: validTripId,
        user_id: user.id,
        description: expense.description,
        category: expense.category,
        amount: expense.amount,
        date: expense.date,
        paid_by: expense.paidBy,
      };

      const { data, error } = await supabase.from('expenses').insert(payload).select().single();
      if (error) throw new Error(error.message);
      if (data) {
        return {
          id: data.id,
          tripId: data.trip_id,
          description: data.description,
          category: data.category,
          amount: Number(data.amount),
          date: data.date,
          paidBy: data.paid_by,
        };
      }
    } else {
      throw new Error('Debes iniciar sesión para registrar gastos.');
    }
  }

  await delay(300);
  const expenses = getStored('vacavibes_expenses', INITIAL_EXPENSES);
  const created: Expense = { ...expense, id: `exp-${Date.now()}` };
  const updated = [created, ...expenses];
  setStored('vacavibes_expenses', updated);

  const categories = getStored('vacavibes_expense_categories', INITIAL_EXPENSE_CATEGORIES);
  const updatedCat = categories.map((cat) =>
    cat.category === expense.category
      ? { ...cat, spent: cat.spent + expense.amount }
      : cat
  );
  setStored('vacavibes_expense_categories', updatedCat);

  return created;
};

// --- PACKING API ---
export const fetchPackingList = async (tripId: string): Promise<PackingItem[]> => {
  if (isSupabaseConfigured) {
    try {
      const query = supabase.from('packing_items').select('*').order('created_at', { ascending: true });
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId);
      if (isUuid) {
        query.eq('trip_id', tripId);
      }
      const { data, error } = await query;
      if (!error && data) {
        return data.map((item: any) => ({
          id: item.id,
          tripId: item.trip_id,
          name: item.name,
          category: item.category,
          packed: item.packed,
        }));
      }
    } catch (e) {
      console.warn('Supabase fetchPackingList error:', e);
    }
    return [];
  }

  await delay();
  const items = getStored('vacavibes_packing', INITIAL_PACKING);
  return items.filter((item) => item.tripId === tripId || !item.tripId);
};

export const togglePackingItem = async (itemId: string): Promise<PackingItem[]> => {
  if (isSupabaseConfigured) {
    try {
      const { data: item } = await supabase.from('packing_items').select('packed, trip_id').eq('id', itemId).single();
      if (item) {
        await supabase.from('packing_items').update({ packed: !item.packed }).eq('id', itemId);
        return fetchPackingList(item.trip_id);
      }
    } catch (e) {
      console.warn('Supabase togglePackingItem error:', e);
    }
  }

  await delay(100);
  const items = getStored('vacavibes_packing', INITIAL_PACKING);
  const updated = items.map((item) =>
    item.id === itemId ? { ...item, packed: !item.packed } : item
  );
  setStored('vacavibes_packing', updated);
  return updated;
};

export const addPackingItem = async (item: Omit<PackingItem, 'id' | 'packed'>): Promise<PackingItem> => {
  if (isSupabaseConfigured) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (user) {
      const validTripId = await ensureRealTripId(item.tripId, user.id);

      const payload = {
        trip_id: validTripId,
        user_id: user.id,
        name: item.name,
        category: item.category,
        packed: false,
      };

      const { data, error } = await supabase.from('packing_items').insert(payload).select().single();
      if (error) throw new Error(error.message);
      if (data) {
        return {
          id: data.id,
          tripId: data.trip_id,
          name: data.name,
          category: data.category,
          packed: data.packed,
        };
      }
    } else {
      throw new Error('Debes iniciar sesión para añadir equipaje.');
    }
  }

  await delay(200);
  const items = getStored('vacavibes_packing', INITIAL_PACKING);
  const created: PackingItem = { ...item, id: `pack-${Date.now()}`, packed: false };
  const updated = [...items, created];
  setStored('vacavibes_packing', updated);
  return created;
};
