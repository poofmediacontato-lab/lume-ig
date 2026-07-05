import { CATEGORIES } from '@/constants';

// Hierarchical taxonomy: Category -> Subcategory -> Item (sub-subcategory)
export type Taxonomy = Record<string, Record<string, string[]>>;

const KEY = 'lume_taxonomy';

const buildInitial = (): Taxonomy => {
  const t: Taxonomy = {};
  CATEGORIES.forEach((c) => {
    t[c] = {};
  });
  return t;
};

export const loadTaxonomy = (): Taxonomy => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return buildInitial();
    const parsed = JSON.parse(raw) as Taxonomy;
    // Ensure default categories always present
    const base = buildInitial();
    return { ...base, ...parsed };
  } catch {
    return buildInitial();
  }
};

export const saveTaxonomy = (t: Taxonomy) => {
  localStorage.setItem(KEY, JSON.stringify(t));
  try {
    window.dispatchEvent(new CustomEvent('lume:taxonomy-updated'));
  } catch {}
};

export const addCategory = (t: Taxonomy, category: string): Taxonomy => {
  if (!category) return t;
  if (t[category]) return t;
  const next = { ...t, [category]: {} };
  saveTaxonomy(next);
  return next;
};

export const addSubcategory = (t: Taxonomy, category: string, sub: string): Taxonomy => {
  if (!category || !sub) return t;
  const cat = t[category] || {};
  if (cat[sub]) return t;
  const next = { ...t, [category]: { ...cat, [sub]: [] } };
  saveTaxonomy(next);
  return next;
};

export const addSubSubcategory = (t: Taxonomy, category: string, sub: string, item: string): Taxonomy => {
  if (!category || !sub || !item) return t;
  const cat = t[category] || {};
  const items = cat[sub] || [];
  if (items.includes(item)) return t;
  const next = {
    ...t,
    [category]: { ...cat, [sub]: [...items, item] },
  };
  saveTaxonomy(next);
  return next;
};
