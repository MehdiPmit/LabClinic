import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { AssistantMessageContent } from './assistant-message-content';

describe('AssistantMessageContent', () => {
    it('renders headings, bullet lists, inline bold/code, and tables cleanly', () => {
        const markdown = [
            '### Today Overview',
            '',
            '- **Active queue:** 4 patients',
            '- Open **Operations → Bills** and inspect `BILL-9001`',
            '',
            '| Metric | Value |',
            '| --- | --- |',
            '| Rooms occupied | 3 / 10 |',
        ].join('\n');

        render(<AssistantMessageContent content={markdown} />);

        expect(screen.getByText('Today Overview')).toBeInTheDocument();
        expect(screen.getByText('Active queue:')).toBeInTheDocument();
        expect(screen.getByText('BILL-9001').tagName).toBe('CODE');
        expect(screen.getByRole('table')).toBeInTheDocument();
        expect(screen.getByText('Rooms occupied')).toBeInTheDocument();
        expect(screen.getByText('3 / 10')).toBeInTheDocument();
    });
});
