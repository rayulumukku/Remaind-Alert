import { createContext, useContext } from 'react';

export const IntentContext = createContext(null);

export function useIntent() {
  const context = useContext(IntentContext);
  if (!context) {
    throw new Error('useIntent must be used within an IntentProvider');
  }
  return context;
}
