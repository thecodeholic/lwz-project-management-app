import { useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Option } from '@/types';

const EMPTY = '__empty__';

/**
 * A select that submits its value through a hidden input, so it works inside
 * an Inertia <Form> and can submit an empty value (sent to the server as null).
 */
export default function SelectField({
    id,
    name,
    options,
    defaultValue,
    placeholder,
    emptyLabel,
    invalid,
}: {
    id: string;
    name: string;
    options: Option[];
    defaultValue?: string | null;
    placeholder?: string;
    emptyLabel?: string;
    invalid?: boolean;
}) {
    const [value, setValue] = useState<string>(
        defaultValue ?? (emptyLabel ? EMPTY : ''),
    );

    return (
        <>
            <input
                type="hidden"
                name={name}
                value={value === EMPTY ? '' : value}
            />
            <Select value={value || undefined} onValueChange={setValue}>
                <SelectTrigger
                    id={id}
                    className="w-full"
                    aria-invalid={invalid || undefined}
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {emptyLabel && (
                        <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>
                    )}
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </>
    );
}
