import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Register from "@/pages/Register";
import ProtectedRoute from "@/components/ProtectedRoute";

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(), invoke: vi.fn(), update: vi.fn(), eq: vi.fn(),
  maybeSingle: vi.fn(), navigate: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { signUp: mocks.signUp }, functions: { invoke: mocks.invoke },
  from: () => ({ update: mocks.update, select: () => ({ eq: () => ({ maybeSingle: mocks.maybeSingle }) }) }),
} }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "new-user" }, loading: false, signOut: vi.fn() }) }));
vi.mock("react-router-dom", async (importOriginal) => ({
  ...await importOriginal<typeof import("react-router-dom")>(), useNavigate: () => mocks.navigate,
}));

describe("registration without contact verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signUp.mockResolvedValue({ data: { session: { user: { id: "new-user" } } }, error: null });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockResolvedValue({ error: null });
    mocks.maybeSingle.mockResolvedValue({ data: { status: "pending" }, error: null });
  });

  it("creates an account directly without requesting a WhatsApp OTP or email confirmation", async () => {
    render(<MemoryRouter><Register /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Maria Silva" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "maria@example.com" } });
    fireEvent.change(screen.getByLabelText("WhatsApp"), { target: { value: "840000000" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "test-password-123" } });
    fireEvent.submit(screen.getByRole("button", { name: "Criar conta" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/dashboard"));
    expect(mocks.signUp).toHaveBeenCalledWith({ email: "maria@example.com", password: "test-password-123", options: { data: { nome: "Maria Silva", telefone: "840000000" } } });
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(mocks.update).toHaveBeenCalledWith({ telefone: "840000000" });
  });

  it("keeps a pending account out of the dashboard until approval", async () => {
    render(<MemoryRouter><ProtectedRoute><div data-testid="private-dashboard" /></ProtectedRoute></MemoryRouter>);
    await waitFor(() => expect(mocks.maybeSingle).toHaveBeenCalled());
    await screen.findByRole("button", { name: "Verificar novamente" });
    expect(screen.queryByTestId("private-dashboard")).toBeNull();
  });

  it("allows an approved account to access the dashboard", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { status: "active" }, error: null });
    render(<MemoryRouter><ProtectedRoute><div data-testid="private-dashboard" /></ProtectedRoute></MemoryRouter>);
    expect(await screen.findByTestId("private-dashboard")).toBeInTheDocument();
  });
});