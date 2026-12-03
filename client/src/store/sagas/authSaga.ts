import { call, put, takeLatest } from "redux-saga/effects";

import { api, getToken, setToken } from "@/lib/api";
import {
  authFailure,
  authSuccess,
  bootstrapEmpty,
  bootstrapRequest,
  bootstrapSuccess,
  loginRequest,
  logout,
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
  } catch (error) {
    yield put(
      authFailure(error instanceof Error ? error.message : "Login failed"),
    );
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
  } catch (error) {
    yield put(
      authFailure(error instanceof Error ? error.message : "Registration failed"),
    );
  }
}

function* logoutWorker() {
  setToken(null);
}

export function* authSaga() {
  yield takeLatest(bootstrapRequest.type, bootstrapWorker);
  yield takeLatest(loginRequest.type, loginWorker);
  yield takeLatest(registerRequest.type, registerWorker);
  yield takeLatest(logout.type, logoutWorker);
}
