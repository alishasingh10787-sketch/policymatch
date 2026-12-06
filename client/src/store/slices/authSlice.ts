import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "agency" | "admin";
  agencyId: string | null;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  status: "idle" | "loading" | "authenticated" | "error";
  error: string | null;
  bootstrapped: boolean;
};

const initialState: AuthState = {
  user: null,
  token: null,
  status: "idle",
  error: null,
  bootstrapped: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    bootstrapRequest(state) {
      state.status = "loading";
      state.error = null;
    },
    bootstrapSuccess(state, action: PayloadAction<{ user: AuthUser; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.status = "authenticated";
      state.bootstrapped = true;
      state.error = null;
    },
    bootstrapEmpty(state) {
      state.user = null;
      state.token = null;
      state.status = "idle";
      state.bootstrapped = true;
      state.error = null;
    },
    loginRequest(
      state,
      _action: PayloadAction<{ email: string; password: string }>,
    ) {
      state.status = "loading";
      state.error = null;
    },
    registerRequest(
      state,
      _action: PayloadAction<{ name: string; email: string; password: string }>,
    ) {
      state.status = "loading";
      state.error = null;
    },
    registerAgencyRequest(
      state,
      _action: PayloadAction<{
        name: string;
        email: string;
        password: string;
        agency: {
          name: string;
          type: "insurer" | "facilitator" | "department";
          description: string;
          contactEmail: string;
        };
      }>,
    ) {
      state.status = "loading";
      state.error = null;
    },
    authSuccess(state, action: PayloadAction<{ user: AuthUser; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.status = "authenticated";
      state.bootstrapped = true;
      state.error = null;
    },
    authFailure(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
      state.bootstrapped = true;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = "idle";
      state.error = null;
      state.bootstrapped = true;
    },
  },
});

export const {
  bootstrapRequest,
  bootstrapSuccess,
  bootstrapEmpty,
  loginRequest,
  registerRequest,
  registerAgencyRequest,
  authSuccess,
  authFailure,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
