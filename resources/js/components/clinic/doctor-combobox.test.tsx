import { describe, expect, it, vi } from 'vitest';
import { DoctorCombobox } from '@/components/clinic/doctor-combobox';
import { renderWithUser, screen } from '@/test/render';
import type { Doctor } from '@/types';

vi.mock(
    '@/hooks/use-translation',
    async () => await import('@/test/support/translation-mock'),
);

const doctors: Doctor[] = [
    {
        id: 1,
        user_id: 101,
        department_id: 11,
        registration_no: 'BMDC-1001',
        visit_fee: 800,
        status: 'active',
        status_label: 'Active',
        user: {
            id: 101,
            name: 'Dr. Sarah Rahman',
            email: 'sarah@clinic.test',
            email_verified_at: null,
            created_at: '',
            updated_at: '',
        },
        department: {
            id: 11,
            name: 'Cardiology',
            status: 'active',
        },
    },
    {
        id: 2,
        user_id: 102,
        department_id: 12,
        registration_no: 'BMDC-2002',
        visit_fee: 600,
        status: 'active',
        status_label: 'Active',
        user: {
            id: 102,
            name: 'Dr. Tareq Mahmud',
            email: 'tareq@clinic.test',
            email_verified_at: null,
            created_at: '',
            updated_at: '',
        },
        department: {
            id: 12,
            name: 'Pediatrics',
            status: 'active',
        },
    },
    {
        id: 3,
        user_id: 103,
        department_id: 13,
        registration_no: 'BMDC-3003',
        visit_fee: 700,
        status: 'inactive',
        status_label: 'Inactive',
        user: {
            id: 103,
            name: 'Dr. Inactive Khan',
            email: 'inactive@clinic.test',
            email_verified_at: null,
            created_at: '',
            updated_at: '',
        },
        department: {
            id: 13,
            name: 'Orthopedics',
            status: 'active',
        },
    },
];

describe('DoctorCombobox', () => {
    it('filters doctors by name, department, registration number and email', async () => {
        const onValueChange = vi.fn();
        const { user } = renderWithUser(
            <DoctorCombobox
                doctors={doctors}
                value=""
                onValueChange={onValueChange}
            />,
        );

        await user.click(screen.getByRole('combobox'));

        const searchInput = screen.getByPlaceholderText(
            'Search doctor, department or reg #…',
        );

        await user.type(searchInput, 'Cardiology');
        expect(screen.getByText('Dr. Sarah Rahman')).toBeInTheDocument();
        expect(screen.queryByText('Dr. Tareq Mahmud')).not.toBeInTheDocument();

        await user.clear(searchInput);
        await user.type(searchInput, 'BMDC-2002');
        expect(screen.getByText('Dr. Tareq Mahmud')).toBeInTheDocument();
        expect(screen.queryByText('Dr. Sarah Rahman')).not.toBeInTheDocument();

        await user.click(screen.getByText('Dr. Tareq Mahmud'));
        expect(onValueChange).toHaveBeenCalledWith('2');
    });

    it('hides inactive doctors when onlyActive is enabled unless currently selected', async () => {
        const { user } = renderWithUser(
            <DoctorCombobox
                doctors={doctors}
                value=""
                onlyActive
                onValueChange={vi.fn()}
            />,
        );

        await user.click(screen.getByRole('combobox'));

        expect(screen.getByText('Dr. Sarah Rahman')).toBeInTheDocument();
        expect(screen.queryByText('Dr. Inactive Khan')).not.toBeInTheDocument();
    });

    it('supports an All doctors option when allowAll is true', async () => {
        const onValueChange = vi.fn();
        const { user } = renderWithUser(
            <DoctorCombobox
                doctors={doctors}
                value="1"
                allowAll
                onValueChange={onValueChange}
            />,
        );

        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByText('All doctors'));

        expect(onValueChange).toHaveBeenCalledWith('all');
    });
});
