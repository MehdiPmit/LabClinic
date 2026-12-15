import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { cn } from '@/lib/utils';

type Block =
    | { type: 'heading'; level: number; text: string }
    | { type: 'unordered-list'; items: string[] }
    | { type: 'ordered-list'; items: string[] }
    | { type: 'table'; headers: string[]; rows: string[][] }
    | { type: 'divider' }
    | { type: 'paragraph'; lines: string[] };

const INLINE_TOKEN_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
const HEADING_PATTERN = /^(#{1,3})\s+(.+)$/;
const UNORDERED_ITEM_PATTERN = /^\s*[-*•]\s+(.+)$/;
const ORDERED_ITEM_PATTERN = /^\s*\d+\.\s+(.+)$/;
const DIVIDER_PATTERN = /^\s*(?:---+|\*\*\*+)\s*$/;
const TABLE_SEPARATOR_PATTERN =
    /^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/;

function parseTableCells(line: string): string[] {
    return line
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.trim());
}

function isTableRow(line: string): boolean {
    const trimmed = line.trim();

    return trimmed.includes('|') && parseTableCells(trimmed).length >= 2;
}

function parseBlocks(content: string): Block[] {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const blocks: Block[] = [];
    let index = 0;

    while (index < lines.length) {
        const line = lines[index] ?? '';
        const trimmed = line.trim();

        if (trimmed === '') {
            index += 1;
            continue;
        }

        if (DIVIDER_PATTERN.test(trimmed)) {
            blocks.push({ type: 'divider' });
            index += 1;
            continue;
        }

        const headingMatch = HEADING_PATTERN.exec(trimmed);
        if (headingMatch !== null) {
            const level = headingMatch[1]?.length ?? 3;
            const text = headingMatch[2]?.trim() ?? '';
            blocks.push({ type: 'heading', level, text });
            index += 1;
            continue;
        }

        const nextLine = lines[index + 1] ?? '';
        if (
            isTableRow(trimmed) &&
            TABLE_SEPARATOR_PATTERN.test(nextLine.trim())
        ) {
            const headers = parseTableCells(trimmed);
            const rows: string[][] = [];
            index += 2;

            while (index < lines.length) {
                const candidate = (lines[index] ?? '').trim();
                if (candidate === '' || !isTableRow(candidate)) {
                    break;
                }
                rows.push(parseTableCells(candidate));
                index += 1;
            }

            blocks.push({ type: 'table', headers, rows });
            continue;
        }

        if (UNORDERED_ITEM_PATTERN.test(line)) {
            const items: string[] = [];

            while (index < lines.length) {
                const current = lines[index] ?? '';
                const match = UNORDERED_ITEM_PATTERN.exec(current);
                if (match === null) {
                    break;
                }
                items.push((match[1] ?? '').trim());
                index += 1;
            }

            blocks.push({ type: 'unordered-list', items });
            continue;
        }

        if (ORDERED_ITEM_PATTERN.test(line)) {
            const items: string[] = [];

            while (index < lines.length) {
                const current = lines[index] ?? '';
                const match = ORDERED_ITEM_PATTERN.exec(current);
                if (match === null) {
                    break;
                }
                items.push((match[1] ?? '').trim());
                index += 1;
            }

            blocks.push({ type: 'ordered-list', items });
            continue;
        }

        const paragraphLines: string[] = [];

        while (index < lines.length) {
            const current = lines[index] ?? '';
            const currentTrimmed = current.trim();
            const upcoming = lines[index + 1] ?? '';

            if (
                currentTrimmed === '' ||
                DIVIDER_PATTERN.test(currentTrimmed) ||
                HEADING_PATTERN.test(currentTrimmed) ||
                UNORDERED_ITEM_PATTERN.test(current) ||
                ORDERED_ITEM_PATTERN.test(current) ||
                (isTableRow(currentTrimmed) &&
                    TABLE_SEPARATOR_PATTERN.test(upcoming.trim()))
            ) {
                break;
            }

            paragraphLines.push(currentTrimmed);
            index += 1;
        }

        if (paragraphLines.length > 0) {
            blocks.push({ type: 'paragraph', lines: paragraphLines });
        }
    }

    return blocks;
}

function renderInline(text: string): ReactNode[] {
    const parts = text.split(INLINE_TOKEN_PATTERN);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
                <strong key={index} className="font-semibold text-foreground">
                    {part.slice(2, -2)}
                </strong>
            );
        }

        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
                <code
                    key={index}
                    className="rounded bg-background/80 px-1.5 py-0.5 font-mono text-xs text-foreground ring-1 ring-border/70 dark:bg-background/60"
                >
                    {part.slice(1, -1)}
                </code>
            );
        }

        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
                <em key={index} className="italic">
                    {part.slice(1, -1)}
                </em>
            );
        }

        return <Fragment key={index}>{part}</Fragment>;
    });
}

type Props = {
    content: string;
    className?: string;
};

export function AssistantMessageContent({ content, className }: Props) {
    const blocks = parseBlocks(content);

    return (
        <div
            className={cn(
                'space-y-2.5 text-sm leading-relaxed text-foreground/95',
                className,
            )}
        >
            {blocks.map((block, index) => {
                if (block.type === 'divider') {
                    return <hr key={index} className="border-border/70" />;
                }

                if (block.type === 'heading') {
                    return (
                        <p
                            key={index}
                            className={cn(
                                'font-semibold tracking-tight text-foreground',
                                block.level === 1 && 'text-base',
                                block.level === 2 && 'text-[0.95rem]',
                                block.level >= 3 && 'text-sm',
                                index > 0 && 'pt-1',
                            )}
                        >
                            {renderInline(block.text)}
                        </p>
                    );
                }

                if (block.type === 'unordered-list') {
                    return (
                        <ul
                            key={index}
                            className="list-disc space-y-1.5 pl-4 marker:text-muted-foreground"
                        >
                            {block.items.map((item, itemIndex) => (
                                <li key={itemIndex} className="pl-0.5">
                                    {renderInline(item)}
                                </li>
                            ))}
                        </ul>
                    );
                }

                if (block.type === 'ordered-list') {
                    return (
                        <ol
                            key={index}
                            className="list-decimal space-y-1.5 pl-4 marker:font-medium marker:text-muted-foreground"
                        >
                            {block.items.map((item, itemIndex) => (
                                <li key={itemIndex} className="pl-0.5">
                                    {renderInline(item)}
                                </li>
                            ))}
                        </ol>
                    );
                }

                if (block.type === 'table') {
                    return (
                        <div
                            key={index}
                            className="overflow-x-auto rounded-md border border-border/70 bg-background/70 dark:bg-background/40"
                        >
                            <table className="w-full border-collapse text-left text-xs">
                                <thead className="border-b border-border/70 bg-muted/60">
                                    <tr>
                                        {block.headers.map(
                                            (header, headerIndex) => (
                                                <th
                                                    key={headerIndex}
                                                    className="px-2.5 py-1.5 font-semibold text-foreground"
                                                >
                                                    {renderInline(header)}
                                                </th>
                                            ),
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {block.rows.map((row, rowIndex) => (
                                        <tr key={rowIndex}>
                                            {row.map((cell, cellIndex) => (
                                                <td
                                                    key={cellIndex}
                                                    className="px-2.5 py-1.5 align-top"
                                                >
                                                    {renderInline(cell)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    );
                }

                return (
                    <p key={index} className="break-words">
                        {block.lines.map((line, lineIndex) => (
                            <Fragment key={lineIndex}>
                                {lineIndex > 0 && <br />}
                                {renderInline(line)}
                            </Fragment>
                        ))}
                    </p>
                );
            })}
        </div>
    );
}
