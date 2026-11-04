import type { ReactNode } from 'react';

/**
 * One labelled value inside a <dl> of record details.
 */
export default function DetailItem({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd>{children}</dd>
        </div>
    );
}
