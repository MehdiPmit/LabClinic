import { Head, useForm } from '@inertiajs/react';
import { Send, ShieldCheck } from 'lucide-react';
import type { FormEvent, KeyboardEvent } from 'react';
import { PageHeader } from '@/components/app/page-header';
import type { AssistantMessage } from '@/components/assistant/assistant-message-list';
import { AssistantMessageList } from '@/components/assistant/assistant-message-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { index, store } from '@/routes/patient-assistant';

type Conversation = {
    id: number;
    messages: AssistantMessage[];
};

type Props = {
    conversation: Conversation | null;
    mode?: 'admin' | 'patient';
};

export default function PatientAssistantIndex({
    conversation,
    mode = 'patient',
}: Props) {
    const { t } = useTranslation();
    const form = useForm({ message: '' });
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

    function submitForm() {
        if (form.processing || !form.data.message.trim()) {
            return;
        }

        form.post(store().url, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submitForm();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            submitForm();
        }
    }

    return (
        <>
            <Head
                title={
                    isAdmin
                        ? t('Clinic System AI Assistant')
                        : t('Patient assistant')
                }
            />

            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={
                        isAdmin
                            ? t('Clinic System AI Assistant')
                            : t('Patient assistant')
                    }
                    description={
                        isAdmin
                            ? t(
                                  'Ask about any clinic operation, appointments, billing, rooms, staff, catalogs, complaints, or system settings.',
                              )
                            : t(
                                  'Ask about doctors, visit fees, or your prescribed medicine schedule.',
                              )
                    }
                    actions={
                        isAdmin ? (
                            <Badge variant="secondary" className="gap-1">
                                <ShieldCheck className="size-3.5" />
                                {t('Admin mode')}
                            </Badge>
                        ) : undefined
                    }
                />

                <Card className="space-y-4 p-4">
                    {conversation?.messages.length ? (
                        <div className="max-h-[55vh] overflow-y-auto pr-1">
                            <AssistantMessageList
                                messages={conversation.messages}
                                sending={form.processing}
                            />
                        </div>
                    ) : (
                        <div className="space-y-4 py-6">
                            {form.processing ? (
                                <AssistantMessageList
                                    messages={[]}
                                    sending={form.processing}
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
                                                disabled={form.processing}
                                                onClick={() =>
                                                    form.setData(
                                                        'message',
                                                        prompt,
                                                    )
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

                    <form onSubmit={submit} className="space-y-3" noValidate>
                        <div className="grid gap-2">
                            <Label htmlFor="message">
                                {t('Your question')}
                            </Label>
                            <Textarea
                                id="message"
                                rows={3}
                                value={form.data.message}
                                onChange={(event) =>
                                    form.setData('message', event.target.value)
                                }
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
                                required
                            />
                            {form.errors.message && (
                                <p className="text-sm text-destructive">
                                    {form.errors.message}
                                </p>
                            )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    'Press Enter to send, Shift+Enter for new line',
                                )}
                            </p>
                            <Button
                                type="submit"
                                disabled={
                                    form.processing || !form.data.message.trim()
                                }
                                loading={form.processing}
                            >
                                <Send className="size-4" />
                                {t('Send message')}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </>
    );
}

PatientAssistantIndex.layout = {
    breadcrumbs: [{ title: 'Patient assistant', href: index() }],
    title: 'Patient assistant',
};
