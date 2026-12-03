import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type MatchResult = {
  fitScore: number;
  whyFit: string;
  caveats?: string;
  policy: {
    id: string;
    name: string;
    type: "insurance" | "government";
    summary: string;
    premiumMin?: number | null;
    coverageAmount?: number | null;
    agency: { name: string };
  };
};

type MatchState = {
  typeFilter: "both" | "insurance" | "government";
  results: MatchResult[];
  aiUsed: boolean;
  compareIds: string[];
  status: "idle" | "loading" | "error";
  error: string | null;
};

const initialState: MatchState = {
  typeFilter: "both",
  results: [],
  aiUsed: false,
  compareIds: [],
  status: "idle",
  error: null,
};

const matchSlice = createSlice({
  name: "match",
  initialState,
  reducers: {
    setTypeFilter(state, action: PayloadAction<MatchState["typeFilter"]>) {
      state.typeFilter = action.payload;
    },
    matchRequest(state) {
      state.status = "loading";
      state.error = null;
    },
    matchSuccess(
      state,
      action: PayloadAction<{ results: MatchResult[]; aiUsed: boolean }>,
    ) {
      state.results = action.payload.results;
      state.aiUsed = action.payload.aiUsed;
      state.status = "idle";
    },
    matchFailure(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
    },
    toggleCompareId(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.compareIds.includes(id)) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
      } else if (state.compareIds.length < 3) {
        state.compareIds.push(id);
      }
    },
    shortlistRequest(_state, _action: PayloadAction<string>) {},
  },
});

export const {
  setTypeFilter,
  matchRequest,
  matchSuccess,
  matchFailure,
  toggleCompareId,
  shortlistRequest,
} = matchSlice.actions;

export default matchSlice.reducer;
