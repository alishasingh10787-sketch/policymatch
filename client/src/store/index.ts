import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";

import authReducer from "@/store/slices/authSlice";
import matchReducer from "@/store/slices/matchSlice";
import profileReducer from "@/store/slices/profileSlice";
import { rootSaga } from "@/store/sagas";

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    match: matchReducer,
  },
  middleware: (getDefault) =>
    getDefault({ thunk: false, serializableCheck: false }).concat(sagaMiddleware),
});

sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
