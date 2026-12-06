import { call, put, select, takeLatest } from "redux-saga/effects";

import { api } from "@/lib/api";
import { notify } from "@/lib/toast";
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
    notify.success(
      `${data.results.length} matches found`,
      data.aiUsed ? "Ranked with AI" : "Ranked with heuristic fallback",
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Match failed";
    yield put(matchFailure(message));
    notify.error("Match failed", message);
  }
}

function* shortlistWorker(action: ReturnType<typeof shortlistRequest>) {
  try {
    yield call(api, "/api/shortlist", {
      method: "POST",
      body: JSON.stringify({ policyId: action.payload }),
    });
    notify.success("Added to shortlist");
  } catch (error) {
    notify.error(
      "Could not shortlist",
      error instanceof Error ? error.message : undefined,
    );
  }
}

export function* matchSaga() {
  yield takeLatest(matchRequest.type, matchWorker);
  yield takeLatest(shortlistRequest.type, shortlistWorker);
}
