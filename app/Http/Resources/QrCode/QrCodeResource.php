<?php

namespace App\Http\Resources\QrCode;

use App\Http\Resources\Clinical\PrescriptionResource;
use App\Http\Resources\Patient\PatientResource;
use App\Models\QrCode;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin QrCode
 */
class QrCodeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $state = $this->isRevoked()
            ? 'revoked'
            : ($this->isExpired() ? 'expired' : 'active');

        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'prescription_id' => $this->prescription_id,
            'token_preview' => substr($this->token_hash, 0, 12).'…',
            'state' => $state,
            'state_label' => match ($state) {
                'revoked' => __('Revoked'),
                'expired' => __('Expired'),
                default => __('Active'),
            },
            'expires_at' => $this->expires_at?->toIso8601String(),
            'revoked_at' => $this->revoked_at?->toIso8601String(),
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'prescription' => $this->whenLoaded(
                'prescription',
                fn () => PrescriptionResource::make($this->prescription)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
