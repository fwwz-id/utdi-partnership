import { describe, expect, test, beforeEach, mock } from "bun:test";
import { renderHook, act, waitFor } from "@testing-library/react";
import { usePartnershipList } from "./usePartnershipList";

// Mock next/navigation
const mockPush = mock(() => {});
const mockSearchParams = new URLSearchParams();

mock.module("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
}));

// Mock service
const mockFetchPartnerships = mock(() =>
  Promise.resolve({
    partnerships: [],
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    },
  })
);

mock.module("../service", () => ({
  fetchPartnerships: mockFetchPartnerships,
}));

describe("Admin usePartnershipList", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockFetchPartnerships.mockClear();
    mockSearchParams.forEach((_, key) => mockSearchParams.delete(key));
  });

  test("should initialize with default values", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await waitFor(() => {
      expect(result.current.partnerships).toEqual([]);
      expect(result.current.pagination.page).toBe(1);
      expect(result.current.searchQuery).toBe("");
      expect(result.current.sortBy).toBe("newest");
    });
  });

  test("should load partnerships on mount", async () => {
    const mockData = {
      partnerships: [
        {
          id: "1",
          activityName: "Test Partnership",
          status: "Active",
        },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    };

    mockFetchPartnerships.mockResolvedValueOnce(mockData);

    const { result } = renderHook(() => usePartnershipList());

    await waitFor(() => {
      expect(mockFetchPartnerships).toHaveBeenCalledWith({
        search: "",
        documentStatus: undefined,
        partnershipStatus: undefined,
        sortBy: "newest",
        page: 1,
        limit: 10,
      });
      expect(result.current.partnerships).toEqual(mockData.partnerships);
    });
  });

  test("should handle search change", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handleSearchChange("university");
    });

    expect(result.current.searchQuery).toBe("university");
    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("search=university"),
      { scroll: false }
    );
  });

  test("should handle document status filter", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handleDocumentStatusChange("Approved");
    });

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("documentStatus=Approved"),
      { scroll: false }
    );
  });

  test("should handle partnership status filter", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handlePartnershipStatusChange("Active");
    });

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("partnershipStatus=Active"),
      { scroll: false }
    );
  });

  test("should handle sort change", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handleSortChange("oldest");
    });

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("sort=oldest"),
      { scroll: false }
    );
  });

  test("should handle page change", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handlePageChange(2);
    });

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("page=2"),
      { scroll: false }
    );
  });

  test("should reset page to 1 when filters change", async () => {
    mockSearchParams.set("page", "3");

    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handleSearchChange("test");
    });

    expect(mockPush).toHaveBeenCalledWith(
      expect.not.stringContaining("page="),
      { scroll: false }
    );
  });

  test("should debounce search queries", async () => {
    const { result } = renderHook(() => usePartnershipList());

    await act(async () => {
      result.current.handleSearchChange("u");
      result.current.handleSearchChange("un");
      result.current.handleSearchChange("uni");
    });

    // Should only call once after debounce
    await waitFor(
      () => {
        expect(mockFetchPartnerships).toHaveBeenCalledTimes(2); // Initial + debounced
      },
      { timeout: 600 }
    );
  });

  test("should read URL params on mount", async () => {
    mockSearchParams.set("search", "test");
    mockSearchParams.set("documentStatus", "Approved");
    mockSearchParams.set("partnershipStatus", "Active");
    mockSearchParams.set("sort", "oldest");
    mockSearchParams.set("page", "2");

    const { result } = renderHook(() => usePartnershipList());

    await waitFor(() => {
      expect(result.current.searchQuery).toBe("test");
      expect(result.current.documentStatus).toBe("Approved");
      expect(result.current.partnershipStatus).toBe("Active");
      expect(result.current.sortBy).toBe("oldest");
      expect(mockFetchPartnerships).toHaveBeenCalledWith({
        search: "test",
        documentStatus: "Approved",
        partnershipStatus: "Active",
        sortBy: "oldest",
        page: 2,
        limit: 10,
      });
    });
  });
});
