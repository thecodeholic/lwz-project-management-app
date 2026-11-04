import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

/**
 * Page links for a paginated Laravel resource collection.
 */
export default function Pagination({
    meta,
    only,
}: {
    meta: Paginated<unknown>['meta'];
    only?: string[];
}) {
    if (meta.last_page <= 1) {
        return meta.total > 0 ? <Summary meta={meta} /> : null;
    }

    return (
        <nav
            aria-label="Pagination"
            className="flex flex-col items-center justify-between gap-3 sm:flex-row"
        >
            <Summary meta={meta} />

            <div className="flex flex-wrap items-center gap-1">
                {meta.links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo;', '‹')
                        .replace('&raquo;', '›')
                        .replace('Previous', '')
                        .replace('Next', '')
                        .trim();

                    const className = cn(
                        'inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-sm',
                        link.active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-input bg-background hover:bg-accent',
                        !link.url && 'pointer-events-none opacity-50',
                    );

                    return link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            only={only}
                            preserveState
                            preserveScroll
                            className={className}
                            aria-current={link.active ? 'page' : undefined}
                        >
                            {label}
                        </Link>
                    ) : (
                        <span key={index} className={className}>
                            {label}
                        </span>
                    );
                })}
            </div>
        </nav>
    );
}

function Summary({ meta }: { meta: Paginated<unknown>['meta'] }) {
    return (
        <p className="text-sm text-muted-foreground">
            Showing {meta.from}–{meta.to} of {meta.total}
        </p>
    );
}
