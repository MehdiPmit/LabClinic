import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency } from '@/lib/format';
import type { PaymentMethod, SelectOption } from '@/types';

export type DiscountType = 'none' | 'fixed' | 'percent';

export type PaymentSplitDraft = {
    method: PaymentMethod;
    amount: string;
    reference: string;
};

export function computeDiscountAndNet(
    subtotal: number,
    discountType: DiscountType,
    discountValue: string,
): { discountAmount: number; netTotal: number } {
    const raw = Number(discountValue || 0);
    const safeVal = Number.isFinite(raw) && raw > 0 ? raw : 0;

    let discountAmount = 0;
    if (discountType === 'fixed') {
        discountAmount = Math.min(subtotal, safeVal);
    } else if (discountType === 'percent') {
        discountAmount = Math.min(
            subtotal,
            Math.round(((subtotal * Math.min(100, safeVal)) / 100) * 100) / 100,
        );
    }

    const netTotal = Math.max(
        0,
        Math.round((subtotal - discountAmount) * 100) / 100,
    );

    return {
        discountAmount: Math.round(discountAmount * 100) / 100,
        netTotal,
    };
}

export function PaymentSplitCollector({
    subtotal,
    discountType,
    discountValue,
    onDiscountTypeChange,
    onDiscountValueChange,
    collectPayment,
    onCollectPaymentChange,
    collectToggleLabel,
    payments,
    onPaymentsChange,
    paymentMethods,
    errors = {},
    idPrefix = 'desk-pay',
}: {
    subtotal: number;
    discountType: DiscountType;
    discountValue: string;
    onDiscountTypeChange: (next: DiscountType) => void;
    onDiscountValueChange: (next: string) => void;
    collectPayment: boolean;
    onCollectPaymentChange: (next: boolean) => void;
    collectToggleLabel?: string;
    payments: PaymentSplitDraft[];
    onPaymentsChange: (next: PaymentSplitDraft[]) => void;
    paymentMethods: SelectOption[];
    errors?: Record<string, string | undefined>;
    idPrefix?: string;
}) {
    const { t } = useTranslation();

    const { discountAmount, netTotal } = computeDiscountAndNet(
        subtotal,
        discountType,
        discountValue,
    );

    const paidTotal = payments.reduce((acc, item) => {
        const val = Number(item.amount || 0);
        return acc + (Number.isFinite(val) && val > 0 ? val : 0);
    }, 0);

    const roundedPaid = Math.round(paidTotal * 100) / 100;
    const remaining = Math.round((netTotal - roundedPaid) * 100) / 100;
    const isMatched = Math.abs(remaining) < 0.01;
    const isOverpaid = remaining < -0.01;

    const addSplit = () => {
        const defaultMethod =
            (paymentMethods[0]?.value as PaymentMethod | undefined) ?? 'cash';
        onPaymentsChange([
            ...payments,
            {
                method: defaultMethod,
                amount: remaining > 0 ? remaining.toFixed(2) : '',
                reference: '',
            },
        ]);
    };

    const updateSplit = (index: number, patch: Partial<PaymentSplitDraft>) => {
        onPaymentsChange(
            payments.map((row, idx) =>
                idx === index ? { ...row, ...patch } : row,
            ),
        );
    };

    const autoFillFirstOrLast = (index: number) => {
        const otherPaid = payments.reduce((acc, item, idx) => {
            if (idx === index) {
                return acc;
            }
            const val = Number(item.amount || 0);
            return acc + (Number.isFinite(val) && val > 0 ? val : 0);
        }, 0);
        const target = Math.max(
            0,
            Math.round((netTotal - otherPaid) * 100) / 100,
        );
        updateSplit(index, { amount: target.toFixed(2) });
    };

    return (
        <div className="space-y-3 rounded-lg border bg-card p-4">
            <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                    <Label htmlFor={`${idPrefix}-disc-type`}>
                        {t('Discount type')}
                    </Label>
                    <Select
                        value={discountType}
                        onValueChange={(val) =>
                            onDiscountTypeChange(val as DiscountType)
                        }
                    >
                        <SelectTrigger id={`${idPrefix}-disc-type`}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">{t('None')}</SelectItem>
                            <SelectItem value="fixed">
                                {t('Fixed amount')}
                            </SelectItem>
                            <SelectItem value="percent">
                                {t('Percentage (%)')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor={`${idPrefix}-disc-val`}>
                        {discountType === 'percent'
                            ? t('Discount (%)')
                            : t('Discount amount')}
                    </Label>
                    <Input
                        id={`${idPrefix}-disc-val`}
                        type="number"
                        min={0}
                        step="0.01"
                        max={discountType === 'percent' ? 100 : undefined}
                        disabled={discountType === 'none'}
                        value={discountType === 'none' ? '0' : discountValue}
                        onChange={(event) =>
                            onDiscountValueChange(event.target.value)
                        }
                    />
                    <InputError message={errors.discount_value} />
                </div>
            </div>

            <div className="space-y-1 rounded-md bg-muted/40 p-2.5 text-xs">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">
                        {t('Subtotal')}:
                    </span>
                    <span className="tabular-nums">
                        {formatCurrency(subtotal)}
                    </span>
                </div>
                {discountAmount > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                        <span>{t('Discount')}:</span>
                        <span className="tabular-nums">
                            -{formatCurrency(discountAmount)}
                        </span>
                    </div>
                )}
                <div className="flex justify-between border-t pt-1 text-sm font-bold">
                    <span>{t('Net Payable')}:</span>
                    <span className="tabular-nums">
                        {formatCurrency(netTotal)}
                    </span>
                </div>
            </div>

            <Separator />

            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <Checkbox
                        id={`${idPrefix}-collect`}
                        checked={collectPayment}
                        onCheckedChange={(checked) =>
                            onCollectPaymentChange(checked === true)
                        }
                    />
                    <Label htmlFor={`${idPrefix}-collect`}>
                        {collectToggleLabel ?? t('Collect payment now')}
                    </Label>
                </div>

                {collectPayment && (
                    <div className="flex items-center gap-2">
                        {isMatched ? (
                            <Badge variant="default" className="gap-1">
                                <CheckCircle2 className="size-3" />
                                {t('Matched')}
                            </Badge>
                        ) : isOverpaid ? (
                            <Badge variant="destructive">
                                {t('Overpaid')}:{' '}
                                {formatCurrency(Math.abs(remaining))}
                            </Badge>
                        ) : (
                            <Badge variant="secondary">
                                {t('Due')}: {formatCurrency(remaining)}
                            </Badge>
                        )}
                    </div>
                )}
            </div>

            {collectPayment && (
                <div className="space-y-2.5">
                    {payments.map((split, idx) => (
                        <div
                            key={idx}
                            className="grid items-end gap-2 rounded-md border p-2.5 sm:grid-cols-12"
                        >
                            <div className="grid gap-1 sm:col-span-4">
                                <Label htmlFor={`${idPrefix}-method-${idx}`}>
                                    {t('Method')}
                                </Label>
                                <Select
                                    value={split.method}
                                    onValueChange={(val) =>
                                        updateSplit(idx, {
                                            method: val as PaymentMethod,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id={`${idPrefix}-method-${idx}`}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {paymentMethods.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-1 sm:col-span-3">
                                <Label htmlFor={`${idPrefix}-amt-${idx}`}>
                                    {t('Amount')}
                                </Label>
                                <Input
                                    id={`${idPrefix}-amt-${idx}`}
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={split.amount}
                                    onChange={(event) =>
                                        updateSplit(idx, {
                                            amount: event.target.value,
                                        })
                                    }
                                />
                            </div>

                            <div className="grid gap-1 sm:col-span-3">
                                <Label htmlFor={`${idPrefix}-ref-${idx}`}>
                                    {t('Reference')}
                                </Label>
                                <Input
                                    id={`${idPrefix}-ref-${idx}`}
                                    value={split.reference}
                                    onChange={(event) =>
                                        updateSplit(idx, {
                                            reference: event.target.value,
                                        })
                                    }
                                    placeholder={t('Txn / Last 4')}
                                />
                            </div>

                            <div className="flex items-center justify-end gap-1 sm:col-span-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className="px-2 text-xs"
                                    onClick={() => autoFillFirstOrLast(idx)}
                                >
                                    {t('Fill')}
                                </Button>
                                {payments.length > 1 && (
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                            onPaymentsChange(
                                                payments.filter(
                                                    (_, i) => i !== idx,
                                                ),
                                            )
                                        }
                                        aria-label={t('Remove payment split')}
                                    >
                                        <Trash2 className="size-4 text-destructive" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}

                    <div className="flex items-center justify-between">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={addSplit}
                        >
                            <Plus className="mr-1 size-3.5" />
                            {t('Add payment method')}
                        </Button>
                        <span className="text-xs text-muted-foreground">
                            {t('Collected')}:{' '}
                            <strong className="text-foreground">
                                {formatCurrency(roundedPaid)}
                            </strong>
                        </span>
                    </div>

                    <InputError message={errors.payments} />
                </div>
            )}
        </div>
    );
}
