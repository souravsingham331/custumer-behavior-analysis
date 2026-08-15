"use client";

import React, { createContext, useContext, useState } from "react";

export interface FilterState {
  dateRange: string;
  country: string;
  segment: string;
  channel: string;
  category: string;
}

interface FilterContextType {
  filters: FilterState;
  setFilter: (key: keyof FilterState, value: string) => void;
  resetFilters: () => void;
  getQueryParams: () => Record<string, string>;
}

const initialFilters: FilterState = {
  dateRange: "all",
  country: "",
  segment: "",
  channel: "",
  category: "",
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const setFilter = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const getQueryParams = (): Record<string, string> => {
    const params: Record<string, string> = {};
    if (filters.country) params.country = filters.country;
    if (filters.segment) params.segment = filters.segment;
    if (filters.channel) params.channel = filters.channel;
    if (filters.category) params.category = filters.category;
    return params;
  };

  return (
    <FilterContext.Provider
      value={{
        filters,
        setFilter,
        resetFilters,
        getQueryParams,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error("useFilters must be used within a FilterProvider");
  }
  return context;
}
