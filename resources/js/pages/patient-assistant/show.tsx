import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import type { AssistantMessage } from '@/components/assistant/assistant-message-list';
import { AssistantMessageList } from '@/components/assistant/assistant-message-list';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { index as adminIndex } from '@/routes/admin/patient-assistant';

type Conversation = {
    id: number;
    user: { name: string; email: string };
    messages: AssistantMessage[];
};

type Props = {
    conversation: Conversation;
};

export default function PatientAssistantShow({ conversation }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Patient assistant conversation')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={conversation.user.name}
                    description={conversation.user.email}
                    actions={
                        <Button asChild variant="outline">
                            <Link href={adminIndex()}>
                                <ArrowLeft className="size-4" />
                                {t('Back to conversations')}
                            </Link>
                        </Button>
                    }
                />

                <Card className="space-y-4 p-4">
                    {conversation.messages.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            {t('No messages yet.')}
                        </p>
                    ) : (
                        <AssistantMessageList
                            messages={conversation.messages}
                            userLabel={t('User')}
                            autoScroll={false}
                        />
                    )}
                </Card>
            </div>
        </>
    );
}

PatientAssistantShow.layout = {
    breadcrumbs: [
        { title: 'AI assistant conversations', href: adminIndex() },
        { title: 'Conversation' },
    ],
    title: 'Patient assistant conversation',
};
