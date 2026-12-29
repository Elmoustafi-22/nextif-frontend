import { create } from "zustand";
import axiosInstance from "../api/axiosInstance";
import type { AmbassadorClass } from "../components/AmbassadorClassManager";

const STORAGE_KEY = "adminSelectedClassId";

interface ClassState {
  classes: AmbassadorClass[];
  selectedClassId: string;
  classSelectionReady: boolean;
  isLoading: boolean;
  fetchClasses: () => Promise<void>;
  setSelectedClassId: (id: string) => void;
}

export const useClassStore = create<ClassState>((set) => ({
  classes: [],
  selectedClassId: "",
  classSelectionReady: false,
  isLoading: false,

  fetchClasses: async () => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get<AmbassadorClass[]>("/admin/ambassador-classes");
      const list = Array.isArray(response.data) ? response.data : [];
      const saved = sessionStorage.getItem(STORAGE_KEY);
      const savedIsValid =
        saved !== null &&
        (saved === "" || saved === "unassigned" || list.some((c) => c._id === saved));
      const active = list.find((c) => c.status === "ACTIVE");
      const nextSelected = savedIsValid ? (saved ?? "") : (active?._id ?? "");
      set({
        classes: list,
        selectedClassId: nextSelected,
        classSelectionReady: true,
        isLoading: false,
      });
    } catch (error) {
      console.error("Failed to fetch ambassador classes:", error);
      set({ classSelectionReady: true, isLoading: false });
    }
  },

  setSelectedClassId: (id: string) => {
    sessionStorage.setItem(STORAGE_KEY, id);
    set({ selectedClassId: id });
  },
}));
