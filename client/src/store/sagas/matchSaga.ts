import { call, put, select, takeLatest } from "redux-saga/effects";

import { api } from "@/lib/api";
import {
  matchFailure,
  matchRequest,
  matchSuccess,
  shortlistRequest,
  type MatchResult,
} from "@/store/slices/matchSlice";
import type { RootState } from "@/store";

function* matchWorker() {
  try {
    const typeFilter: RootState["match"]["typeFilter"] = yield select(
      (s: RootState) => s.match.typeFilter,
    );
    const data: { results: MatchResult[]; aiUsed: boolean } = yield call(
      api,
      "/api/match",
      {
        method: "POST",
        body: JSON.stringify({ type: typeFilter }),
      },
    );
    yield put(matchSuccess(data));
  } catch (error) {
    yield put(
      matchFailure(error instanceof Error ? error.message : "Match failed"),
    );
  }
}

function* shortlistWorker(action: ReturnType<typeof shortlistRequest>) {
  try {
    yield call(api, "/api/shortlist", {
      method: "POST",
      body: JSON.stringify({ policyId: action.payload }),
    });
  } catch {
    // non-blocking; UI can ignore
  }
}

export function* matchSaga() {
  yield takeLatest(matchRequest.type, matchWorker);
  yield takeLatest(shortlistRequest.type, shortlistWorker);
}
