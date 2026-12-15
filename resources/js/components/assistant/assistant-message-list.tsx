import { Bot, User } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AssistantMessageContent } from '@/components/assistant/assistant-message-content';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

export type AssistantMessage = {
    id: number;
    role: 'user' | 'assistant';
    content: string;
    created_at: string | null;
};

type Props = {
    messages: AssistantMessage[];
    userLabel?: string;
    sending?: boolean;
    autoScroll?: boolean;
    className?: string;
};

export function AssistantMessageList({
    messages,
    userLabel,
    sending = false,
    autoScroll = true,
    className,
}: Props) {
    const { t } = useTranslation();
    const bottomRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!autoScroll) {
            return;
        }

        const target = bottomRef.current;
        if (target !== null && typeof target.scrollIntoView === 'function') {
            target.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
    }, [autoScroll, messages.length, sending]);

    return (
        <div className={cn('flex flex-col gap-3.5', className)}>
            {messages.map((item) => {
                const isUser = item.role === 'user';

                return (
                    <div
                        key={item.id}
                        className={cn(
                            'flex items-start gap-2.5',
                            isUser ? 'flex-row-reverse' : 'flex-row',
                        )}
                    >
                        <div
                            aria-hidden="true"
                            className={cn(
                                'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border',
                                isUser
                                    ? 'border-primary/25 bg-primary/10 text-primary'
                                    : 'border-border bg-background text-muted-foreground shadow-2xs',
                            )}
                        >
                            {isUser ? (
                                <User className="size-3.5" />
                            ) : (
                                <Bot className="size-3.5" />
                            )}
                        </div>

                        <div
                            className={cn(
                                'max-w-[88%] rounded-xl px-3.5 py-2.5 shadow-2xs',
                                isUser
                                    ? 'rounded-tr-xs border border-primary/20 bg-primary/10 text-foreground dark:bg-primary/15'
                                    : 'rounded-tl-xs border border-border/70 bg-muted/60 text-foreground dark:bg-muted/40',
                            )}
                        >
                            <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground">
                                {isUser
                                    ? (userLabel ?? t('You'))
                                    : t('Assistant')}
                            </p>

                            {isUser ? (
                                <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                                    {item.content}
                                </p>
                            ) : (
                                <AssistantMessageContent
                                    content={item.content}
                                />
                            )}
                        </div>
                    </div>
                );
            })}

            {sending && (
                <div className="flex items-start gap-2.5">
                    <div
                        aria-hidden="true"
                        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-2xs"
                    >
                        <Bot className="size-3.5" />
                    </div>
                    <div className="rounded-xl rounded-tl-xs border border-border/70 bg-muted/60 px-3.5 py-2.5 shadow-2xs dark:bg-muted/40">
                        <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground">
                            {t('Assistant')}
                        </p>
                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                            <span className="size-1.5 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
                            <span className="size-1.5 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
                            <span className="ml-1">{t('Thinking…')}</span>
                        </p>
                    </div>
                </div>
            )}

            <div ref={bottomRef} />
        </div>
    );
}
