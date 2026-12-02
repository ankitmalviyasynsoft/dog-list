import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Navbar } from "@/components/layout/Navbar";

const mockUseGetMeQuery = vi.fn();

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/services/auth.service", () => ({
  useGetMeQuery: () => mockUseGetMeQuery(),
  useLogoutMutation: () => [vi.fn(), { isLoading: false }],
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Navbar auth visibility", () => {
  it("hides Dashboard link and shows Admin Login when user is not logged in", () => {
    mockUseGetMeQuery.mockReturnValue({ data: undefined, isError: true });

    render(<Navbar />);

    expect(screen.queryByRole("link", { name: /Dashboard/i })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Catalog/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Admin Login/i })).toBeInTheDocument();
  });

  it("shows Dashboard link and Sign out button when user is logged in as admin", () => {
    mockUseGetMeQuery.mockReturnValue({
      data: { success: true, data: { user: { id: "1", email: "admin@example.com", role: "admin" } } },
      isError: false,
    });

    render(<Navbar />);

    expect(screen.getAllByRole("link", { name: /Dashboard/i }).length).toBeGreaterThan(0);
    expect(screen.getByText("admin@example.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign out/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Admin Login/i })).not.toBeInTheDocument();
  });
});
