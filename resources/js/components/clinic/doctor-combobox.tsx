import { useMemo } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency } from '@/lib/format';
import type { Doctor } from '@/types';

type Props = {
    id?: string;
    doctors: Doctor[];
    value: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    allowAll?: boolean;
    allLabel?: string;
    allValue?: string;
    onlyActive?: boolean;
    includeDoctorId?: string | number | null;
    showFee?: boolean;
    className?: string;
    disabled?: boolean;
    modal?: boolean;
};

export function DoctorCombobox({
    id,
    doctors,
    value,
    onValueChange,
    placeholder,
    searchPlaceholder,
    emptyMessage,
    allowAll = false,
    allLabel,
    allValue = 'all',
    onlyActive = false,
    includeDoctorId = null,
    showFee = true,
    className,
    disabled = false,
    modal = false,
}: Props) {
    const { t } = useTranslation();

    const options = useMemo<ComboboxOption[]>(() => {
        const filteredDoctors = onlyActive
            ? doctors.filter(
                  (doctor) =>
                      doctor.status === 'active' ||
                      String(doctor.id) === value ||
                      (includeDoctorId !== null &&
                          includeDoctorId !== undefined &&
                          String(doctor.id) === String(includeDoctorId)),
              )
            : doctors;

        const mapped: ComboboxOption[] = filteredDoctors.map((doctor) => {
            const descriptionParts = [
                doctor.department?.name,
                doctor.registration_no,
                showFee ? formatCurrency(doctor.visit_fee) : null,
                doctor.status === 'inactive' ? t('Inactive') : null,
            ].filter(Boolean);

            return {
                value: String(doctor.id),
                label: doctor.user?.name ?? `#${doctor.id}`,
                description:
                    descriptionParts.length > 0
                        ? descriptionParts.join(' · ')
                        : doctor.user?.email || undefined,
                keywords: [
                    doctor.user?.name,
                    doctor.user?.email,
                    doctor.department?.name,
                    doctor.registration_no,
                    doctor.status_label,
                ]
                    .filter(Boolean)
                    .join(' '),
            };
        });

        if (allowAll) {
            return [
                {
                    value: allValue,
                    label: allLabel ?? t('All doctors'),
                },
                ...mapped,
            ];
        }

        return mapped;
    }, [
        allLabel,
        allValue,
        allowAll,
        doctors,
        includeDoctorId,
        onlyActive,
        showFee,
        t,
        value,
    ]);

    return (
        <Combobox
            id={id}
            options={options}
            value={value}
            onValueChange={onValueChange}
            placeholder={
                placeholder ??
                (allowAll ? (allLabel ?? t('All doctors')) : t('Select doctor'))
            }
            searchPlaceholder={
                searchPlaceholder ?? t('Search doctor, department or reg #…')
            }
            emptyMessage={emptyMessage ?? t('No doctors found')}
            className={className}
            disabled={disabled}
            modal={modal}
        />
    );
}
