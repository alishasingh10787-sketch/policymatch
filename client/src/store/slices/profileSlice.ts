import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Profile = {
  age: number | null;
  city: string;
  state: string;
  incomeBand: string;
  goals: string[];
  preferredTypes: string;
  budgetMax: number | null;
  priorities: string[];
};

type ProfileState = {
  data: Profile | null;
  status: "idle" | "loading" | "saving" | "error";
  error: string | null;
};

const initialState: ProfileState = {
  data: null,
  status: "idle",
  error: null,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    fetchProfileRequest(state) {
      state.status = "loading";
      state.error = null;
    },
    fetchProfileSuccess(state, action: PayloadAction<Profile | null>) {
      state.data = action.payload;
      state.status = "idle";
    },
    fetchProfileFailure(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
    },
    saveProfileRequest(state, _action: PayloadAction<Profile>) {
      state.status = "saving";
      state.error = null;
    },
    saveProfileSuccess(state, action: PayloadAction<Profile>) {
      state.data = action.payload;
      state.status = "idle";
    },
    saveProfileFailure(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
    },
  },
});

export const {
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFailure,
  saveProfileRequest,
  saveProfileSuccess,
  saveProfileFailure,
} = profileSlice.actions;

export default profileSlice.reducer;
