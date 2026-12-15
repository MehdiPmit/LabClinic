<?php

namespace App\Http\Resources\Clinical;

use App\Models\Medicine;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Medicine
 */
class MedicineResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'mrp_price' => (float) $this->mrp_price,
            'pack_size' => (int) ($this->pack_size ?: 1),
            'piece_price' => (float) $this->piece_price,
            'information_url' => $this->information_url,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
