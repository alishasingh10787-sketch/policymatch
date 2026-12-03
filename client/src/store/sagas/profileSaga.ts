import { call, put, takeLatest } from "redux-saga/effects";

import { api } from "@/lib/api";
import {
  fetchProfileFailure,
  fetchProfileRequest,
  fetchProfileSuccess,
  saveProfileFailure,
  saveProfileRequest,
  saveProfileSuccess,
  type Profile,
} from "@/store/slices/profileSlice";

function* fetchProfileWorker() {
  try {
    const data: { profile: Profile | null } = yield call(api, "/api/profile");
    yield put(fetchProfileSuccess(data.profile));
  } catch (error) {
    yield put(
      fetchProfileFailure(
        error instanceof Error ? error.message : "Failed to load profile",
      ),
    );
  }
}

function* saveProfileWorker(action: ReturnType<typeof saveProfileRequest>) {
  try {
    const data: { profile: Profile } = yield call(api, "/api/profile", {
      method: "PUT",
      body: JSON.stringify(action.payload),
    });
    yield put(saveProfileSuccess(data.profile));
  } catch (error) {
    yield put(
      saveProfileFailure(
        error instanceof Error ? error.message : "Failed to save profile",
      ),
    );
  }
}

export function* profileSaga() {
  yield takeLatest(fetchProfileRequest.type, fetchProfileWorker);
  yield takeLatest(saveProfileRequest.type, saveProfileWorker);
}
