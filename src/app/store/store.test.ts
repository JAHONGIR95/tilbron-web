import { describe, expect, it } from "vitest";

import { baseApi } from "@/shared/api";

import { store } from "./store";

describe("store", () => {
  it("RTK Query keshi baseApi.reducerPath kaliti ostida turadi", () => {
    expect(store.getState()).toHaveProperty(baseApi.reducerPath);
  });
});
