import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import { useTranslation } from './use-translation';

const mockUsePage = vi.fn();

vi.mock('@inertiajs/react', () => ({
    usePage: () => mockUsePage(),
}));

function Probe() {
    const { t, locale, supported } = useTranslation();

    return (
        <div>
            <span data-testid="locale">{locale}</span>
            <span data-testid="text">
                {t('Hello :name', { name: 'World' })}
            </span>
            <span data-testid="supported">{supported.length}</span>
        </div>
    );
}

describe('useTranslation', () => {
    it('falls back safely when i18n is missing from page props', () => {
        mockUsePage.mockReturnValue({ props: { status: 500 } });

        render(<Probe />);

        expect(screen.getByTestId('locale')).toHaveTextContent('en');
        expect(screen.getByTestId('text')).toHaveTextContent('Hello World');
        expect(screen.getByTestId('supported')).toHaveTextContent('0');
    });
});
