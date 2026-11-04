import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { useListFilters } from '@/hooks/use-list-filters';
import type { Option } from '@/types';

const ALL = '__all__';

export type ToolbarSelect = {
    key: string;
    label: string;
    options: Option[];
};

/**
 * A search box and select filters for a list page.
 */
export default function ListToolbar({
    listFilters,
    searchPlaceholder,
    selects = [],
}: {
    listFilters: ReturnType<typeof useListFilters>;
    searchPlaceholder: string;
    selects?: ToolbarSelect[];
}) {
    const { filters, setFilter, setSearch, clearFilters, hasFilters } =
        listFilters;

    return (
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <div className="relative md:max-w-xs md:flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    type="search"
                    value={filters.search ?? ''}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    className="pl-9"
                />
            </div>

            {selects.map((select) => (
                <Select
                    key={select.key}
                    value={filters[select.key] ?? ALL}
                    onValueChange={(value) =>
                        setFilter(select.key, value === ALL ? undefined : value)
                    }
                >
                    <SelectTrigger
                        className="w-full md:w-44"
                        aria-label={select.label}
                    >
                        <SelectValue placeholder={select.label} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>
                            All {select.label.toLowerCase()}
                        </SelectItem>
                        {select.options.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ))}

            {hasFilters && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="self-start md:self-auto"
                >
                    <X />
                    Clear
                </Button>
            )}
        </div>
    );
}
