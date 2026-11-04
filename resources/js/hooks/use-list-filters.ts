import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { Filters } from '@/types';

type UseListFiltersReturn = {
    filters: Filters;
    setFilter: (key: string, value: string | undefined) => void;
    setSearch: (value: string) => void;
    clearFilters: () => void;
    hasFilters: boolean;
};

/**
 * Keep list filters in the query string and reload only the listed props.
 *
 * Changing a filter always returns to the first page.
 */
export function useListFilters(
    url: string,
    initialFilters: Filters,
    only: string[],
): UseListFiltersReturn {
    const [filters, setFilters] = useState<Filters>(initialFilters);
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (searchTimeout.current) {
                clearTimeout(searchTimeout.current);
            }
        };
    }, []);

    const visit = (nextFilters: Filters) => {
        const query = Object.fromEntries(
            Object.entries(nextFilters).filter(
                ([, value]) => value !== undefined && value !== '',
            ),
        );

        router.get(url, query, {
            only,
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const setFilter = (key: string, value: string | undefined) => {
        const nextFilters = { ...filters, [key]: value };

        setFilters(nextFilters);
        visit(nextFilters);
    };

    const setSearch = (value: string) => {
        const nextFilters = { ...filters, search: value };

        setFilters(nextFilters);

        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
        }

        searchTimeout.current = setTimeout(() => visit(nextFilters), 300);
    };

    const clearFilters = () => {
        setFilters({});
        visit({});
    };

    return {
        filters,
        setFilter,
        setSearch,
        clearFilters,
        hasFilters: Object.values(filters).some(
            (value) => value !== undefined && value !== '',
        ),
    };
}
