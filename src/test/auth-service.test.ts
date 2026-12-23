import { describe, expect, it, vi } from "vitest";

const updateUserMock = vi.fn(async () => ({
  data: { user: { id: "user-123" } },
  error: null,
}));

vi.mock("@/lib/supabase", () => ({
  requireSupabaseClient: () => ({
    auth: {
      updateUser: updateUserMock,
    },
  }),
  getSupabaseClient: () => null,
}));

import { updateUserPassword } from "@/features/auth/auth-service";

describe("auth-service password update", () => {
  it("sends snake_case current_password matching Supabase UserAttributes", async () => {
    await updateUserPassword({
      currentPassword: "OldPassword1",
      password: "NewPassword2",
    });

    expect(updateUserMock).toHaveBeenCalledWith({
      password: "NewPassword2",
      current_password: "OldPassword1",
    });
  });

  it("omits current_password for password recovery resets", async () => {
    updateUserMock.mockClear();
    await updateUserPassword({ password: "NewPassword2" });
    expect(updateUserMock).toHaveBeenCalledWith({
      password: "NewPassword2",
    });
  });
});
