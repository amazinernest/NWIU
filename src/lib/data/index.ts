import { localService } from './local';
import { createSupabaseService } from './supabase';
import type { DataService } from './service';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const forceLocal = import.meta.env.VITE_DATA === 'local';

export const data: DataService = !forceLocal && url && key ? createSupabaseService(url, key) : localService;
export const isDemo = data.admin.mode === 'demo';
export * from './types';
export { can, areas, defaultLevel, levelFor, type Area, type Level } from './service';
