<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $prescription->prescription_no }} - {{ $clinic->clinic_name }}</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 42mm 14mm 38mm 14mm;
        }

        body {
            font-family: Helvetica, "DejaVu Sans", sans-serif;
            font-size: 10px;
            color: #1e293b;
            line-height: 1.45;
            margin: 0;
            padding: 0;
        }

        .w-100 { width: 100%; }
        .border-collapse { border-collapse: collapse; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .muted { color: #64748b; }
        .small { font-size: 8.5px; }

        /* Proper Fixed Header */
        .pdf-header {
            position: fixed;
            top: -32mm;
            left: 0;
            right: 0;
            border-bottom: 1.5px solid #0f172a;
            padding-bottom: 6px;
        }

        .clinic-name {
            font-size: 15px;
            font-weight: bold;
            color: #0f172a;
            margin: 0 0 2px 0;
        }

        .clinic-meta {
            font-size: 8.5px;
            color: #475569;
            margin: 0;
        }

        .doctor-name {
            font-size: 12px;
            font-weight: bold;
            color: #0f172a;
            margin: 0 0 2px 0;
        }

        .doctor-meta {
            font-size: 8.5px;
            color: #475569;
            margin: 0;
        }

        /* Proper Fixed Footer */
        .pdf-footer {
            position: fixed;
            bottom: -30mm;
            left: 0;
            right: 0;
            border-top: 1px solid #cbd5e1;
            padding-top: 6px;
        }

        .qr-img {
            width: 44px;
            height: 44px;
            border: 1px solid #e2e8f0;
            padding: 2px;
            background: #ffffff;
        }

        .signature-line {
            display: inline-block;
            min-width: 160px;
            border-top: 1px solid #334155;
            padding-top: 3px;
            text-align: center;
        }

        .footer-bar {
            margin-top: 4px;
            font-size: 7.5px;
            color: #94a3b8;
            text-align: center;
        }

        /* Patient Bar */
        .patient-bar {
            width: 100%;
            border-collapse: collapse;
            border-bottom: 1px solid #e2e8f0;
            margin-bottom: 12px;
            padding-bottom: 6px;
        }

        .patient-bar td {
            padding: 4px 8px 8px 0;
            vertical-align: top;
            font-size: 9.5px;
        }

        .meta-label {
            color: #64748b;
            font-size: 8.5px;
        }

        /* Clinical Notes */
        .clinical-section {
            margin-bottom: 14px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e2e8f0;
        }

        .clinical-table {
            width: 100%;
            border-collapse: collapse;
        }

        .clinical-table td {
            padding: 2.5px 8px 2.5px 0;
            vertical-align: top;
            font-size: 9.5px;
        }

        .clinical-key {
            width: 22%;
            color: #475569;
            font-weight: bold;
        }

        /* Rx Section */
        .rx-title {
            font-family: "DejaVu Sans", sans-serif;
            font-size: 18px;
            font-weight: bold;
            color: #0f172a;
            margin: 0 0 6px 0;
        }

        .rx-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }

        .rx-table th {
            text-align: left;
            font-size: 8.5px;
            text-transform: uppercase;
            letter-spacing: 0.4px;
            color: #475569;
            border-top: 1px solid #cbd5e1;
            border-bottom: 1px solid #cbd5e1;
            padding: 6px 6px;
        }

        .rx-table td {
            padding: 7px 6px;
            border-bottom: 1px solid #f1f5f9;
            vertical-align: top;
            font-size: 9.5px;
        }

        .med-name {
            font-weight: bold;
            color: #0f172a;
            font-size: 10px;
        }

        .med-instructions {
            font-size: 8.5px;
            color: #475569;
            margin-top: 2px;
        }

        .followup-line {
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
            font-size: 9.5px;
        }
    </style>
</head>
<body>
    @php
        $patientAge = $patient->birth_date
            ? $patient->birth_date->age.' yrs'
            : ($patient->reported_age ? $patient->reported_age.' yrs' : 'N/A');
    @endphp

    <header class="pdf-header">
        <table class="w-100 border-collapse">
            <tr>
                <td style="width: 55%; vertical-align: top;">
                    <p class="clinic-name">{{ $clinic->clinic_name }}</p>
                    @if($clinic->address)
                        <p class="clinic-meta">{{ $clinic->address }}</p>
                    @endif
                    <p class="clinic-meta">
                        @if($clinic->phone)
                            Tel: {{ $clinic->phone }}
                        @endif
                        @if($clinic->phone && $clinic->ambulance_phone)
                            &nbsp;|&nbsp;
                        @endif
                        @if($clinic->ambulance_phone)
                            Emergency: {{ $clinic->ambulance_phone }}
                        @endif
                    </p>
                </td>
                <td class="text-right" style="width: 45%; vertical-align: top;">
                    <p class="doctor-name">{{ $doctor->user->name }}</p>
                    <p class="doctor-meta">
                        {{ $doctor->department->name ?? 'Physician' }}
                        @if($doctor->registration_no)
                            &middot; Reg: {{ $doctor->registration_no }}
                        @endif
                    </p>
                    <p class="doctor-meta" style="margin-top: 3px;">
                        Rx: <strong>{{ $prescription->prescription_no }}</strong>
                        &middot; {{ $prescription->issued_at->format('d M Y') }}
                    </p>
                </td>
            </tr>
        </table>
    </header>

    <footer class="pdf-footer">
        <table class="w-100 border-collapse">
            <tr>
                <td style="width: 55%; vertical-align: middle;">
                    <table class="border-collapse">
                        <tr>
                            <td style="vertical-align: middle; padding-right: 8px;">
                                <img src="{{ $qrDataUri }}" alt="QR" class="qr-img">
                            </td>
                            <td style="vertical-align: middle;">
                                <div style="font-weight: bold; font-size: 8.5px; color: #334155;">
                                    {{ $prescription->prescription_no }}
                                </div>
                                <div class="small muted">
                                    Scan QR to verify prescription
                                    @if($qrExpiresAt)
                                        &middot; Valid until {{ $qrExpiresAt->format('d M Y') }}
                                    @endif
                                </div>
                            </td>
                        </tr>
                    </table>
                </td>
                <td class="text-right" style="width: 45%; vertical-align: bottom;">
                    <div class="signature-line">
                        <div style="font-weight: bold; font-size: 9px;">{{ $doctor->user->name }}</div>
                        <div class="small muted">{{ $doctor->department->name ?? 'Physician' }}</div>
                    </div>
                </td>
            </tr>
        </table>
        <div class="footer-bar">
            {{ $clinic->clinic_name }} &middot; Printed {{ now()->format('d M Y, h:i A') }}
        </div>
    </footer>

    <main>
        <table class="patient-bar">
            <tr>
                <td style="width: 40%;">
                    <span class="meta-label">Patient:</span>
                    <strong>{{ $patient->name }}</strong>
                    <span class="muted small">({{ $patient->patient_no }})</span>
                </td>
                <td style="width: 22%;">
                    <span class="meta-label">Age:</span>
                    <strong>{{ $patientAge }}</strong>
                </td>
                <td style="width: 16%;">
                    <span class="meta-label">Blood:</span>
                    <strong>{{ $patient->blood_group?->value ?? 'N/A' }}</strong>
                </td>
                <td class="text-right" style="width: 22%;">
                    <span class="meta-label">Phone:</span>
                    <strong>{{ $patient->phone }}</strong>
                </td>
            </tr>
        </table>

        @if($consultation->symptoms || $consultation->observations || $consultation->diagnosis || $consultation->treatment_notes)
            <div class="clinical-section">
                <table class="clinical-table">
                    @if($consultation->symptoms)
                        <tr>
                            <td class="clinical-key">Symptoms</td>
                            <td>{{ $consultation->symptoms }}</td>
                        </tr>
                    @endif
                    @if($consultation->observations)
                        <tr>
                            <td class="clinical-key">Vitals / Findings</td>
                            <td>{{ $consultation->observations }}</td>
                        </tr>
                    @endif
                    @if($consultation->diagnosis)
                        <tr>
                            <td class="clinical-key">Diagnosis</td>
                            <td><strong>{{ $consultation->diagnosis }}</strong></td>
                        </tr>
                    @endif
                    @if($consultation->treatment_notes)
                        <tr>
                            <td class="clinical-key">Advice</td>
                            <td>{{ $consultation->treatment_notes }}</td>
                        </tr>
                    @endif
                </table>
            </div>
        @endif

        <p class="rx-title">&#8478;</p>

        <table class="rx-table">
            <thead>
                <tr>
                    <th style="width: 6%;">#</th>
                    <th style="width: 44%;">Medicine</th>
                    <th style="width: 16%;">Dose</th>
                    <th style="width: 18%;">Frequency</th>
                    <th style="width: 16%;">Duration</th>
                </tr>
            </thead>
            <tbody>
                @forelse($prescription->items as $index => $item)
                    <tr>
                        <td class="muted">{{ $index + 1 }}.</td>
                        <td>
                            <div class="med-name">{{ $item->medicine_name }}</div>
                            @if($item->instructions)
                                <div class="med-instructions">{{ $item->instructions }}</div>
                            @endif
                        </td>
                        <td>{{ $item->dose }}</td>
                        <td>{{ $item->frequency }}</td>
                        <td>{{ $item->duration }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center muted">No medications prescribed.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        @if($followUp)
            <div class="followup-line">
                <strong>Next Follow-Up:</strong>
                {{ $followUp->visit_date->format('d M Y') }}
                @if($followUp->notes)
                    &mdash; {{ $followUp->notes }}
                @endif
            </div>
        @endif
    </main>
</body>
</html>
