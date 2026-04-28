// src/context/CartContext.tsx (stub temporaire — sera remplacé en Task 14)
export function useCart() {
  return {
    ids: new Set<string>(),
    add: (_id: string) => {},
    remove: (_id: string) => {},
    clear: () => {},
    size: 0,
  };
}
