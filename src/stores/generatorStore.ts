import { create } from 'zustand';

export type CardType = 'profile' | 'contributions' | 'streak' | 'repository';

export interface HistoryState {
  selectedCard: CardType;
  cardTheme: 'dark' | 'light';
  borderRadius: number;
  squircle: number;
  padding: number;
  scale: number;
}

interface GeneratorState {
  selectedCard: CardType;
  cardTheme: 'dark' | 'light';
  borderRadius: number;
  squircle: number;
  padding: number;
  scale: number;
  cardNode: HTMLDivElement | null;
  
  // History
  past: HistoryState[];
  future: HistoryState[];

  // Actions
  setSelectedCard: (card: CardType) => void;
  setCardTheme: (theme: 'dark' | 'light') => void;
  setBorderRadius: (radius: number) => void;
  setSquircle: (squircle: number) => void;
  setPadding: (padding: number) => void;
  setScale: (scale: number) => void;
  setCardNode: (node: HTMLDivElement | null) => void;
  
  saveHistoryState: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useGeneratorStore = create<GeneratorState>((set, get) => {
  const getSnapshot = (): HistoryState => {
    const { selectedCard, cardTheme, borderRadius, squircle, padding, scale } = get();
    return { selectedCard, cardTheme, borderRadius, squircle, padding, scale };
  };

  return {
    selectedCard: 'profile',
    cardTheme: 'dark',
    borderRadius: 24,
    squircle: 0,
    padding: 32,
    scale: 1.0,
    cardNode: null,
    past: [],
    future: [],

    setSelectedCard: (card) => {
      get().saveHistoryState();
      set({ selectedCard: card });
    },
    setCardTheme: (theme) => {
      get().saveHistoryState();
      set({ cardTheme: theme });
    },
    setBorderRadius: (radius) => set({ borderRadius: radius }),
    setSquircle: (squircle) => set({ squircle }),
    setPadding: (padding) => set({ padding }),
    setScale: (scale) => set({ scale }),
    setCardNode: (node) => set({ cardNode: node }),

    saveHistoryState: () => {
      const snapshot = getSnapshot();
      set((state) => {
        // Prevent pushing duplicate states
        if (state.past.length > 0) {
          const last = state.past[state.past.length - 1];
          if (
            last.selectedCard === snapshot.selectedCard &&
            last.cardTheme === snapshot.cardTheme &&
            last.borderRadius === snapshot.borderRadius &&
            last.squircle === snapshot.squircle &&
            last.padding === snapshot.padding &&
            last.scale === snapshot.scale
          ) {
            return {};
          }
        }
        return {
          past: [...state.past, snapshot],
          future: [], // Clear redo history on new action
        };
      });
    },

    undo: () => {
      const { past, future } = get();
      if (past.length === 0) return;

      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      const currentSnapshot = getSnapshot();

      set({
        ...previous,
        past: newPast,
        future: [currentSnapshot, ...future],
      });
    },

    redo: () => {
      const { past, future } = get();
      if (future.length === 0) return;

      const next = future[0];
      const newFuture = future.slice(1);
      const currentSnapshot = getSnapshot();

      set({
        ...next,
        past: [...past, currentSnapshot],
        future: newFuture,
      });
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,
  };
});
