import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithUser, screen } from '@/test/render';
import { PatientAssistantLauncher } from './patient-assistant-launcher';

vi.mock('@/hooks/use-translation', async () => {
    return await import('@/test/support/translation-mock');
});

vi.mock('@/routes/patient-assistant', () => ({
    index: () => ({ url: '/patient-assistant' }),
    store: () => ({ url: '/patient-assistant' }),
}));

describe('PatientAssistantLauncher', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ conversation: null, mode: 'patient' }),
            }),
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('opens the chat form without navigating away', async () => {
        const { user } = renderWithUser(<PatientAssistantLauncher />);

        await user.click(
            screen.getByRole('button', { name: 'Open patient assistant' }),
        );

        expect(await screen.findByRole('dialog')).toBeInTheDocument();
        expect(
            await screen.findByLabelText('Your question'),
        ).toBeInTheDocument();
        expect(fetch).toHaveBeenCalledWith(
            '/patient-assistant',
            expect.objectContaining({ credentials: 'same-origin' }),
        );
    });

    it('displays admin mode badge and system quick prompts for administrators', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({
                    conversation: null,
                    mode: 'admin',
                }),
            }),
        );

        const { user } = renderWithUser(<PatientAssistantLauncher />);

        await user.click(
            screen.getByRole('button', { name: 'Open patient assistant' }),
        );

        expect(await screen.findByText('Admin mode')).toBeInTheDocument();
        expect(
            screen.getByText('Clinic System AI Assistant'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', {
                name: "Give me today's clinic operations summary",
            }),
        ).toBeInTheDocument();
    });
});
