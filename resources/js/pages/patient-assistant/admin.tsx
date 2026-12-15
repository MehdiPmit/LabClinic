import { Head, Link } from '@inertiajs/react';
import { MessagesSquare } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { index as adminIndex, show } from '@/routes/admin/patient-assistant';

type Conversation = {
    id: number;
    user: { name: string; email: string };
    messages_count: number;
    latest_message: { content: string; role: 'user' | 'assistant' } | null;
    updated_at: string | null;
};

type Props = {
    conversations: {
        data: Conversation[];
        links: { url: string | null; label: string; active: boolean }[];
    };
};

export default function PatientAssistantAdmin({ conversations }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('AI assistant conversations')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={t('AI assistant conversations')}
                    description={t(
                        'Review conversations between patients and the clinic assistant.',
                    )}
                />

                {conversations.data.length === 0 ? (
                    <Card className="p-8 text-center text-sm text-muted-foreground">
                        {t('No conversations yet.')}
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {conversations.data.map((conversation) => (
                            <Card
                                key={conversation.id}
                                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0 space-y-1">
                                    <p className="font-medium">
                                        {conversation.user.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {conversation.user.email}
                                    </p>
                                    <p className="line-clamp-2 text-sm text-muted-foreground">
                                        {conversation.latest_message?.content ??
                                            t('No messages yet.')}
                                    </p>
                                </div>
                                <Button asChild variant="outline">
                                    <Link href={show(conversation.id)}>
                                        <MessagesSquare className="size-4" />
                                        {t('Open conversation')}
                                    </Link>
                                </Button>
                            </Card>
                        ))}
                    </div>
                )}

                {conversations.links.length > 3 && (
                    <nav className="flex flex-wrap justify-center gap-2">
                        {conversations.links.map((link, index) => {
                            const label = link.label
                                .replace('&laquo; ', '')
                                .replace(' &raquo;', '');

                            return link.url ? (
                                <Button
                                    key={`${label}-${index}`}
                                    asChild
                                    size="sm"
                                    variant={
                                        link.active ? 'default' : 'outline'
                                    }
                                >
                                    <Link href={link.url}>{t(label)}</Link>
                                </Button>
                            ) : (
                                <Button
                                    key={`${label}-${index}`}
                                    size="sm"
                                    variant="outline"
                                    disabled
                                >
                                    {t(label)}
                                </Button>
                            );
                        })}
                    </nav>
                )}
            </div>
        </>
    );
}

PatientAssistantAdmin.layout = {
    breadcrumbs: [{ title: 'AI assistant conversations', href: adminIndex() }],
    title: 'AI assistant conversations',
};
