import { describe, it, expect } from "vitest";
import { getAllUsers, changeUserTier, grantProAccess, revokeProAccess, resetPromptCounter } from "./admin";

describe("Admin Procedures", () => {
  it("should export getAllUsers procedure", () => {
    expect(getAllUsers).toBeDefined();
  });

  it("should export changeUserTier procedure", () => {
    expect(changeUserTier).toBeDefined();
  });

  it("should export grantProAccess procedure", () => {
    expect(grantProAccess).toBeDefined();
  });

  it("should export revokeProAccess procedure", () => {
    expect(revokeProAccess).toBeDefined();
  });

  it("should export resetPromptCounter procedure", () => {
    expect(resetPromptCounter).toBeDefined();
  });
});
