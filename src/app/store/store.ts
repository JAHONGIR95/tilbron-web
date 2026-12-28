import { configureStore } from '@reduxjs/toolkit'

// Empty for now: baseApi and its middleware are added by hand in the next step.
// Until a first reducer exists, Redux logs a dev warning about the empty map.
export const store = configureStore({
  reducer: {},
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
