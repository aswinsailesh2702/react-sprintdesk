import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns the initial value when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorage("k", "fallback"));
    expect(result.current[0]).toBe("fallback");
  });

  it("persists writes to localStorage", () => {
    const { result } = renderHook(() => useLocalStorage("k", "a"));
    act(() => result.current[1]("b"));
    expect(window.localStorage.getItem("k")).toBe(JSON.stringify("b"));
  });

  it("reads a previously stored value on mount", () => {
    window.localStorage.setItem("k", JSON.stringify("stored"));
    const { result } = renderHook(() => useLocalStorage("k", "fallback"));
    expect(result.current[0]).toBe("stored");
  });
});