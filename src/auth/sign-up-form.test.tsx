import type { Session } from "@supabase/supabase-js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, it, vi } from "vitest";

import { AuthPage, AuthProvider } from "@/auth/auth";

type AuthCallback = (event: string, session: Session | null) => void;

const auth = vi.hoisted(() => ({
  callback: null as AuthCallback | null,
  getSession: vi.fn(),
  mfa: {
    enroll: vi.fn(),
    listFactors: vi.fn(),
  },
  onAuthStateChange: vi.fn(),
  resend: vi.fn(),
  signUp: vi.fn(),
  updateUser: vi.fn(),
  verifyOtp: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({ getSupabaseClient: () => ({ auth }) }));

const session = { user: { email: "new@example.com", id: "user-new" } } as Session;

beforeEach(() => {
  vi.resetAllMocks();
  auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
  auth.mfa.enroll.mockResolvedValue({
    data: { id: "totp-new", totp: { qr_code: "data:image/svg+xml,qr", secret: "SECRET123" } },
    error: null,
  });
  // Not instant, like the real request, so queued auth events run while it is pending.
  auth.mfa.listFactors.mockImplementation(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { data: { all: [], totp: [] }, error: null };
  });
  auth.onAuthStateChange.mockImplementation((callback: AuthCallback) => {
    auth.callback = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  auth.resend.mockResolvedValue({ error: null });
  auth.signUp.mockResolvedValue({ data: { session: null, user: null }, error: null });
  auth.updateUser.mockImplementation(() => {
    auth.callback?.("USER_UPDATED", session);
    return Promise.resolve({ error: null });
  });
  auth.verifyOtp.mockImplementation(() => {
    auth.getSession.mockResolvedValue({ data: { session }, error: null });
    auth.callback?.("SIGNED_IN", session);
    return Promise.resolve({ error: null });
  });
});

async function reachCodeStep() {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/auth/sign-up"]}>
        <AuthProvider>
          <AuthPage appName="Test App" mode="sign-up" />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await user.type(await screen.findByLabelText("First name"), "New");
  await user.type(screen.getByLabelText("Last name"), "Person");
  await user.type(screen.getByLabelText("Email"), "new@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Create account" }));
  await user.type(await screen.findByLabelText("Code"), "1234567890");
  return user;
}

const submitCode = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "Verify and create account" }));

it("checks the code, sets the password, then sets up the authenticator", async () => {
  const user = await reachCodeStep();
  await submitCode(user);

  expect(await screen.findByText("Set up authentication")).toBeInTheDocument();
  expect(auth.verifyOtp).toHaveBeenCalledWith({
    email: "new@example.com",
    token: "1234567890",
    type: "signup",
  });
  expect(auth.updateUser).toHaveBeenCalledWith({ password: "password123" });
  // Once for the new session and once by the setup form.
  expect(auth.mfa.listFactors).toHaveBeenCalledTimes(2);
});

it("stays on the code step when the code is wrong", async () => {
  auth.verifyOtp.mockResolvedValue({ error: { message: "Token has expired or is invalid" } });
  const user = await reachCodeStep();
  await submitCode(user);

  expect(await screen.findByText("Token has expired or is invalid")).toBeInTheDocument();
  expect(auth.updateUser).not.toHaveBeenCalled();
});

it("continues when the password is the one already saved", async () => {
  auth.updateUser.mockResolvedValue({ error: { code: "same_password", message: "Same" } });
  const user = await reachCodeStep();
  await submitCode(user);

  expect(await screen.findByText("Set up authentication")).toBeInTheDocument();
});

it("does not move on until the password is saved, and checks the code once", async () => {
  auth.updateUser.mockResolvedValueOnce({ error: { message: "Service unavailable" } });
  const user = await reachCodeStep();
  await submitCode(user);

  expect(await screen.findByText(/your password could not be saved/)).toBeInTheDocument();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.queryByText("Set up authentication")).not.toBeInTheDocument();

  await submitCode(user);
  expect(await screen.findByText("Set up authentication")).toBeInTheDocument();
  expect(auth.verifyOtp).toHaveBeenCalledOnce();
});

it("sends another code", async () => {
  const user = await reachCodeStep();
  await user.click(screen.getByRole("button", { name: "Resend code" }));

  expect(await screen.findByText("We sent a new code.")).toBeInTheDocument();
  expect(auth.resend).toHaveBeenCalledWith({ email: "new@example.com", type: "signup" });
});
