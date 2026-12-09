import type { Category } from "@/types/domain";

export type FlatCategory = {
  id: string;
  name: string;
  depth: number;
  path: string;
  hasChildren: boolean;
};

/** Depth-first flattening of the category tree, preserving parent paths. */
export function flattenCategories(categories: Category[], depth = 0, prefix = ""): FlatCategory[] {
  const output: FlatCategory[] = [];
  for (const category of categories) {
    const path = prefix ? `${prefix} / ${category.name}` : category.name;
    const children = category.sub_categories ?? [];
    output.push({
      id: category.id,
      name: category.name,
      depth,
      path,
      hasChildren: children.length > 0,
    });
    if (children.length > 0) {
      output.push(...flattenCategories(children, depth + 1, path));
    }
  }
  return output;
}

export function countCategories(categories: Category[]): number {
  return categories.reduce(
    (total, category) => total + 1 + countCategories(category.sub_categories ?? []),
    0,
  );
}

export function findCategory(categories: Category[], id: string): Category | null {
  for (const category of categories) {
    if (category.id === id) return category;
    const nested = findCategory(category.sub_categories ?? [], id);
    if (nested) return nested;
  }
  return null;
}
