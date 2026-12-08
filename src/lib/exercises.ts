export function groupBy<T>(
    items: T[],
    getKey: (item: T) => string
  ): Record<string, T[]> {
    return items.reduce((groups, item) => {
      const key = getKey(item);
  
      if (!groups[key]) {
        groups[key] = [];
      }
  
      groups[key].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  }
  
  export function updateById<T extends { id: number | string }>(
    items: T[],
    id: number | string,
    updates: Partial<T>
  ): T[] {
    return items.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
  }
  
  export function deepPick(
    obj: Record<string, unknown>,
    paths: string[]
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};
  
    for (const path of paths) {
      const keys = path.split(".");
      let current: unknown = obj;
  
      for (const key of keys) {
        if (
          current === null ||
          typeof current !== "object" ||
          !(key in current)
        ) {
          current = undefined;
          break;
        }
  
        current = (current as Record<string, unknown>)[key];
      }
  
      if (current === undefined) continue;
  
      let target = result;
  
      keys.forEach((key, index) => {
        if (index === keys.length - 1) {
          target[key] = current;
        } else {
          if (!target[key]) target[key] = {};
          target = target[key] as Record<string, unknown>;
        }
      });
    }
  
    return result;
  }
  
  export function debounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number
  ): (...args: Args) => void {
    let timer: ReturnType<typeof setTimeout>;
  
    return (...args: Args) => {
      clearTimeout(timer);
  
      timer = setTimeout(() => {
        callback(...args);
      }, delay);
    };
  }
  
  export function uniqueBy<T, K>(
    items: T[],
    getKey: (item: T) => K
  ): T[] {
    const seen = new Set<K>();
  
    return items.filter((item) => {
      const key = getKey(item);
  
      if (seen.has(key)) return false;
  
      seen.add(key);
      return true;
    });
  }
  
  export function sortBy<T, V extends string | number>(
    items: T[],
    getValue: (item: T) => V
  ): T[] {
    return [...items].sort((a, b) => {
      const first = getValue(a);
      const second = getValue(b);
  
      if (first < second) return -1;
      if (first > second) return 1;
  
      return 0;
    });
  }
  
  export function chunk<T>(items: T[], size: number): T[][] {
    if (!Number.isInteger(size) || size <= 0) {
      throw new Error("Size must be a positive integer");
    }
  
    const result: T[][] = [];
  
    for (let i = 0; i < items.length; i += size) {
      result.push(items.slice(i, i + size));
    }
  
    return result;
  }
  
  export function pick<T extends object, K extends keyof T>(
    obj: T,
    keys: K[]
  ): Pick<T, K> {
    const result = {} as Pick<T, K>;
  
    for (const key of keys) {
      result[key] = obj[key];
    }
  
    return result;
  }
  
  export function omit<T extends object, K extends keyof T>(
    obj: T,
    keys: K[]
  ): Omit<T, K> {
    const result = { ...obj } as Partial<T>;
  
    for (const key of keys) {
      delete result[key];
    }
  
    return result as Omit<T, K>;
  }
  
  export function countBy<T>(
    items: T[],
    getKey: (item: T) => string
  ): Record<string, number> {
    return items.reduce((counts, item) => {
      const key = getKey(item);
      counts[key] = (counts[key] ?? 0) + 1;
  
      return counts;
    }, {} as Record<string, number>);
  }
  
  export function partition<T>(
    items: T[],
    predicate: (item: T) => boolean
  ): [T[], T[]] {
    const matching: T[] = [];
    const remaining: T[] = [];
  
    for (const item of items) {
      if (predicate(item)) {
        matching.push(item);
      } else {
        remaining.push(item);
      }
    }
  
    return [matching, remaining];
  }
  
  export type NestedArray<T> = T | NestedArray<T>[];
  
  export function flatten<T>(items: NestedArray<T>[]): T[] {
    const result: T[] = [];
  
    for (const item of items) {
      if (Array.isArray(item)) {
        result.push(...flatten(item as NestedArray<T>[]));
      } else {
        result.push(item as T);
      }
    }
  
    return result;
}
  