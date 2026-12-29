import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminDashboard from "../AdminDashboard";
import api from "../../api/axiosInstance";

vi.mock("../../api/axiosInstance", () => ({ default: { get: vi.fn() } }));
const renderDashboard = () => render(<MemoryRouter><AdminDashboard /></MemoryRouter>);

describe("Admin dashboard", () => {
  beforeEach(() => vi.resetAllMocks());
  it("shows statistics, activity and quick actions", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: {
      stats: { activeAmbassadors: 128, pendingSubmissions: 12, openComplaints: 3, messagesSent: 284 },
      recentActivity: [{ id: "1", ambassadorName: "Ada", taskTitle: "Campus report", status: "SUBMITTED", time: "2026-12-28" }],
    } } as any);
    renderDashboard();
    expect(await screen.findByText("Campus report")).toBeInTheDocument();
    expect(screen.getByText("Pending review")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /bulk onboarding/i })).toHaveAttribute("href", "/ambassadors?bulk=1");
  });
  it("can retry after a failed request", async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ data: {
      stats: { activeAmbassadors: 0, pendingSubmissions: 0, openComplaints: 0, messagesSent: 0 }, recentActivity: [],
    } } as any);
    renderDashboard();
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await screen.findByText("No recent task submissions yet.")).toBeInTheDocument();
  });
});
