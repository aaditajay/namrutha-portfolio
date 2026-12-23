import { defaultContent } from './defaultContent';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export const STORAGE_KEY = 'nams_portfolio_content_v1';
const CONTENT_TABLE = 'portfolio_content';
const CONTENT_ROW_ID = 'main';

const mergeObjects = (base, override) => {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return base;
  }
  const result = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (Array.isArray(val)) {
      result[key] = val;
    } else if (
      val &&
      typeof val === 'object' &&
      base[key] &&
      typeof base[key] === 'object' &&
      !Array.isArray(base[key])
    ) {
      result[key] = mergeObjects(base[key], val);
    } else if (val !== undefined) {
      result[key] = val;
    }
  }
  return result;
};

const writeLocalCache = (content) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    // Ignore storage quota errors
  }
};

export const loadContent = () => {
  if (typeof window === 'undefined') return defaultContent;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultContent;
    return mergeObjects(defaultContent, JSON.parse(raw));
  } catch {
    return defaultContent;
  }
};

export const fetchRemoteContent = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return { content: loadContent(), source: 'local', updatedAt: null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from(CONTENT_TABLE)
      .select('content, updated_at')
      .eq('id', CONTENT_ROW_ID)
      .maybeSingle();

    if (error) {
      return { content: loadContent(), source: 'local', updatedAt: null, error: error.message };
    }

    if (!data || !data.content) {
      return { content: loadContent(), source: 'supabase', updatedAt: null, error: null };
    }

    const merged = mergeObjects(defaultContent, data.content);
    writeLocalCache(merged);
    return { content: merged, source: 'supabase', updatedAt: data.updated_at || null, error: null };
  } catch (err) {
    return {
      content: loadContent(),
      source: 'local',
      updatedAt: null,
      error: err instanceof Error ? err.message : 'Failed to reach Supabase'
    };
  }
};

export const saveContent = async (content) => {
  writeLocalCache(content);

  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, source: 'local', updatedAt: new Date().toISOString(), error: null };
  }

  try {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        ok: false,
        source: 'local',
        updatedAt: null,
        error: 'Session expired. Please sign in again to publish to Supabase.'
      };
    }

    const { data, error } = await supabase
      .from(CONTENT_TABLE)
      .upsert(
        {
          id: CONTENT_ROW_ID,
          content,
          updated_by: user.id
        },
        { onConflict: 'id' }
      )
      .select('updated_at')
      .single();

    if (error) {
      return { ok: false, source: 'local', updatedAt: null, error: error.message };
    }

    return {
      ok: true,
      source: 'supabase',
      updatedAt: data?.updated_at || new Date().toISOString(),
      error: null
    };
  } catch (err) {
    return {
      ok: false,
      source: 'local',
      updatedAt: null,
      error: err instanceof Error ? err.message : 'Failed to save to Supabase'
    };
  }
};

export const resetContent = async () => {
  const fresh = structuredClone(defaultContent);
  writeLocalCache(fresh);

  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, content: fresh, source: 'local', updatedAt: new Date().toISOString(), error: null };
  }

  const result = await saveContent(fresh);
  return { ...result, content: fresh };
};
