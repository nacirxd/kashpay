import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppInstallNotify from "@/components/dashboard/AppInstallNotify";

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

afterEach(cleanup);

describe("Settings app installation", () => {
  it("opens manual installation when the browser has no install prompt", () => {
    render(<AppInstallNotify settings controls="install" />);
    fireEvent.click(screen.getByRole("button", { name: "Baixar o app" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("uses the available browser installation prompt", async () => {
    render(<AppInstallNotify settings controls="install" />);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt, userChoice: Promise.resolve({ outcome: "accepted" }),
    });
    act(() => { window.dispatchEvent(event); });
    fireEvent.click(screen.getByRole("button", { name: "Baixar o app" }));
    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    expect(event.defaultPrevented).toBe(true);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("prevents another installation after the browser reports it installed", () => {
    render(<AppInstallNotify settings controls="install" />);
    act(() => { window.dispatchEvent(new Event("appinstalled")); });
    expect((screen.getByRole("button", { name: "App instalado" }) as HTMLButtonElement).disabled).toBe(true);
  });
});