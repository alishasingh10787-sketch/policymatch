import { all, fork } from "redux-saga/effects";

import { authSaga } from "./authSaga";
import { matchSaga } from "./matchSaga";
import { profileSaga } from "./profileSaga";

export function* rootSaga() {
  yield all([fork(authSaga), fork(profileSaga), fork(matchSaga)]);
}
