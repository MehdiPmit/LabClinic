import { MessagesSquare, Send, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type { AssistantMessage } from '@/components/assistant/assistant-message-list';
import { AssistantMessageList } from '@/components/assistant/assistant-message-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { index, store } from '@/routes/patient-assistant';

type AssistantMode = 'admin' | 'patient';

type Conversation = {
    id: number;
    messages: AssistantMessage[];
};

type AssistantPayload = {
    conversation: Conversation | null;
    mode: AssistantMode;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function parsePayload(payload: unknown): AssistantPayload {
    if (!isRecord(payload) || !('conversation' in payload)) {
        throw new Error('Invalid assistant response.');
    }

    const mode: AssistantMode = payload.mode === 'admin' ? 'admin' : 'patient';
    const conversation = payload.conversation;

    if (conversation === null) {
        return { conversation: null, mode };
    }

    if (
        !isRecord(conversation) ||
        typeof conversation.id !== 'number' ||
        !Array.isArray(conversation.messages)
    ) {
        throw new Error('Invalid assistant response.');
    }

    const messages = conversation.messages.map((message): AssistantMessage => {
        if (
            !isRecord(message) ||
            typeof message.id !== 'number' ||
            (message.role !== 'user' && message.role !== 'assistant') ||
            typeof message.content !== 'string' ||
            (typeof message.created_at !== 'string' &&
                message.created_at !== null)
        ) {
            throw new Error('Invalid assistant response.');
        }

        return {
            id: message.id,
            role: message.role,
            content: message.content,
            created_at: message.created_at,
        };
    });

    return { conversation: { id: conversation.id, messages }, mode };
}

function validationMessage(payload: unknown): string | null {
    if (!isRecord(payload) || !isRecord(payload.errors)) {
        return null;
    }

    const messages = payload.errors.message;

    return Array.isArray(messages) && typeof messages[0] === 'string'
        ? messages[0]
        : null;
}

function xsrfToken(): string | null {
    const cookie = document.cookie
        .split('; ')
        .find((value) => value.startsWith('XSRF-TOKEN='));

    return cookie
        ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length))
        : null;
}

export function PatientAssistantLauncher() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [mode, setMode] = useState<AssistantMode>('patient');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const label = t('Open patient assistant');
    const isAdmin = mode === 'admin';

    const quickPrompts = isAdmin
        ? [
              t("Give me today's clinic operations summary"),
              t('Show billing, collections, and open bills'),
              t('Check room and bed occupancy'),
              t('List open complaints and pending follow-ups'),
          ]
        : [
              t('Which doctors are active and what are their fees?'),
              t("Show doctors' weekly schedules"),
              t('When should I take my prescribed medicines?'),
          ];

    async function loadConversation() {
        setLoading(true);
        setLoaded(false);
        setError(null);

        try {
            const response = await fetch(index().url, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error(
                    t('Could not load your conversation. Please try again.'),
                );
            }

            const payload: unknown = await response.json();
            const parsed = parsePayload(payload);
            setConversation(parsed.conversation);
            setMode(parsed.mode);
            setLoaded(true);
        } catch {
            setError(t('Could not load your conversation. Please try again.'));
        } finally {
            setLoading(false);
        }
    }

    function handleOpenChange(nextOpen: boolean) {
        setOpen(nextOpen);

        if (nextOpen) {
            void loadConversation();
        }
    }

    async function sendContent(rawContent: string) {
        const content = rawContent.trim();
        const token = xsrfToken();

        if (!content || !loaded || sending || !token) {
            if (!token) {
                setError(t('Could not send your message. Please try again.'));
            }

            return;
        }

        setSending(true);
        setError(null);

        try {
            const response = await fetch(store().url, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': token,
                },
                body: JSON.stringify({ message: content }),
            });

            if (response.status === 422) {
                const payload: unknown = await response.json();
                const serverMessage = validationMessage(payload);
                setError(
                    serverMessage
                        ? t(serverMessage)
                        : t('Could not send your message. Please try again.'),
                );
                return;
            }

            if (!response.ok) {
                setError(t('Could not send your message. Please try again.'));
                return;
            }

            const payload: unknown = await response.json();
            const parsed = parsePayload(payload);
            setConversation(parsed.conversation);
            setMode(parsed.mode);
            setMessage('');
        } catch {
            setError(t('Could not send your message. Please try again.'));
        } finally {
            setSending(false);
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void sendContent(message);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            void sendContent(message);
        }
    }

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetTrigger asChild>
                <Button
                    type="button"
                    size="icon"
                    aria-label={label}
                    title={label}
                    className="fixed right-4 bottom-4 z-50 size-14 rounded-full shadow-lg md:right-6 md:bottom-6"
                >
                    <MessagesSquare aria-hidden="true" className="size-6" />
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-lg">
                <SheetHeader className="border-b p-4 pr-12">
                    <div className="flex flex-wrap items-center gap-2">
                        <SheetTitle>
                            {isAdmin
                                ? t('Clinic System AI Assistant')
                                : t('Clinic AI assistant')}
                        </SheetTitle>
                        {isAdmin && (
                            <Badge variant="secondary" className="gap-1">
                                <ShieldCheck className="size-3" />
                                {t('Admin mode')}
                            </Badge>
                        )}
                    </div>
                    <SheetDescription className="sr-only">
                        {isAdmin
                            ? t('Clinic System AI Assistant')
                            : t('Clinic AI assistant')}
                    </SheetDescription>
                </SheetHeader>

                <div className="min-h-0 flex-1 overflow-y-auto p-4">
                    {loading ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            {t('Loading conversation…')}
                        </p>
                    ) : error && !loaded ? (
                        <div className="space-y-3 py-8 text-center">
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => void loadConversation()}
                            >
                                {t('Try again')}
                            </Button>
                        </div>
                    ) : conversation?.messages.length ? (
                        <AssistantMessageList
                            messages={conversation.messages}
                            sending={sending}
                        />
                    ) : (
                        <div className="space-y-4 py-6">
                            {sending ? (
                                <AssistantMessageList
                                    messages={[]}
                                    sending={sending}
                                />
                            ) : (
                                <>
                                    <p className="text-center text-sm text-muted-foreground">
                                        {t(
                                            'Ask your first question to get started.',
                                        )}
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        {quickPrompts.map((prompt) => (
                                            <Button
                                                key={prompt}
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-auto py-1.5 text-left text-xs whitespace-normal"
                                                disabled={!loaded || sending}
                                                onClick={() =>
                                                    setMessage(prompt)
                                                }
                                            >
                                                {prompt}
                                            </Button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-3 border-t bg-background p-4"
                    noValidate
                >
                    {error && loaded && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                    <div className="grid gap-2">
                        <Label htmlFor="assistant-widget-message">
                            {t('Your question')}
                        </Label>
                        <Textarea
                            id="assistant-widget-message"
                            rows={2}
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={
                                isAdmin
                                    ? t(
                                          'Ask about clinic operations, billing, rooms, appointments, or system options…',
                                      )
                                    : t(
                                          'Ask about doctors, fees, or medication times…',
                                      )
                            }
                            maxLength={2000}
                            disabled={!loaded || loading || sending}
                            required
                        />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-muted-foreground">
                            {t('Press Enter to send, Shift+Enter for new line')}
                        </p>
                        <Button
                            type="submit"
                            disabled={
                                !loaded || loading || sending || !message.trim()
                            }
                            loading={sending}
                        >
                            <Send className="size-4" />
                            {t('Send message')}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
