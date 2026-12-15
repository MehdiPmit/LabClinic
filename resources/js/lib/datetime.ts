export function toDateInputValue(value?: string | null): string {
    if (!value) {
        return '';
    }

    return value.slice(0, 10);
}

export function toDateTimeLocalValue(value?: string | null): string {
    if (!value) {
        return '';
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return value.slice(0, 16);
    }

    const pad = (part: number): string => String(part).padStart(2, '0');

    return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

export function fromDateTimeLocalValue(value?: string | null): string {
    if (!value) {
        return '';
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toISOString();
}

export function nowDateTimeLocalValue(): string {
    return toDateTimeLocalValue(new Date().toISOString());
}

export function todayDateInputValue(): string {
    return toDateInputValue(new Date().toISOString());
}

export const WEEKDAY_NAMES: ReadonlyArray<{ value: number; label: string }> = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
];

export function weekdayLabel(weekday: number): string {
    return (
        WEEKDAY_NAMES.find((item) => item.value === weekday)?.label ??
        String(weekday)
    );
}
