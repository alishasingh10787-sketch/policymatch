import { call, put, takeLatest } from "redux-saga/effects";

import { api, getToken, setToken } from "@/lib/api";
import { notify } from "@/lib/toast";
import {
  authFailure,
  authSuccess,
  bootstrapEmpty,
  bootstrapRequest,
  bootstrapSuccess,
  loginRequest,
  logout,
  registerAgencyRequest,
  registerRequest,
  type AuthUser,
} from "@/store/slices/authSlice";

function* bootstrapWorker() {
  const token = getToken();
  if (!token) {
    yield put(bootstrapEmpty());
    return;
  }
  try {
    const data: { user: AuthUser } = yield call(api, "/api/auth/me");
    yield put(bootstrapSuccess({ user: data.user, token }));
  } catch {
    setToken(null);
    yield put(bootstrapEmpty());
  }
}

function* loginWorker(action: ReturnType<typeof loginRequest>) {
  try {
    const data: { token: string; user: AuthUser } = yield call(api, "/api/auth/login", {
      method: "POST",
      body: JSON.stringify(action.payload),
    });
    setToken(data.token);
    yield put(authSuccess(data));
    notify.success("Signed in", `Welcome back, ${data.user.name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    yield put(authFailure(message));
    notify.error("Sign in failed", message);
  }
}

function* registerWorker(action: ReturnType<typeof registerRequest>) {
  try {
    const data: { token: string; user: AuthUser } = yield call(
      api,
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(action.payload),
      },
    );
    setToken(data.token);
    yield put(authSuccess(data));
    notify.success("Account created", "Next: complete your requirements profile");
    localStorage.removeItem("policymatch_story_v1");
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";
    yield put(authFailure(message));
    notify.error("Could not register", message);
  }
}

function* registerAgencyWorker(action: ReturnType<typeof registerAgencyRequest>) {
  try {
    const data: { token: string; user: AuthUser } = yield call(
      api,
      "/api/auth/register-agency",
      {
        method: "POST",
        body: JSON.stringify(action.payload),
      },
    );
    setToken(data.token);
    yield put(authSuccess(data));
    notify.success("Agency account created", "Your org profile is ready — add listings next");
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";
    yield put(authFailure(message));
    notify.error("Could not register agency", message);
  }
}

function* logoutWorker() {
  setToken(null);
  notify.info("Signed out");
}

export function* authSaga() {
  yield takeLatest(bootstrapRequest.type, bootstrapWorker);
  yield takeLatest(loginRequest.type, loginWorker);
  yield takeLatest(registerRequest.type, registerWorker);
  yield takeLatest(registerAgencyRequest.type, registerAgencyWorker);
  yield takeLatest(logout.type, logoutWorker);
}
