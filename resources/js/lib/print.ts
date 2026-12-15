export type ClinicPrintOptions = {
    paperWidthMm?: number;
};

export function triggerClinicPrint(options?: ClinicPrintOptions): void {
    const sheets = Array.from(
        document.querySelectorAll<HTMLElement>('.clinic-print-sheet'),
    );

    if (sheets.length === 0) {
        window.print();
        return;
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;

    if (!doc || !win) {
        iframe.remove();
        window.print();
        return;
    }

    const styles = Array.from(
        document.querySelectorAll('link[rel="stylesheet"], style'),
    )
        .map((node) => node.outerHTML)
        .join('\n');

    const paperWidthMm = options?.paperWidthMm;
    const isThermalPos = typeof paperWidthMm === 'number' && paperWidthMm > 0;
    const printableWidthMm = isThermalPos ? Math.max(48, paperWidthMm - 4) : 0;

    const pageRules = isThermalPos
        ? `
        @page {
            size: ${paperWidthMm}mm auto;
            margin: 2mm;
        }
        html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 auto !important;
            padding: 0 !important;
            width: ${printableWidthMm}mm !important;
            max-width: ${printableWidthMm}mm !important;
            height: auto !important;
            overflow: visible !important;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .clinic-print-sheet {
            width: 100% !important;
            max-width: ${printableWidthMm}mm !important;
            margin: 0 auto 4mm auto !important;
            padding: 2mm !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: #ffffff !important;
            color: #000000 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
        }
        .clinic-print-sheet:not(:last-child) {
            page-break-after: always !important;
            break-after: page !important;
        }
        .text-muted-foreground {
            color: #111827 !important;
        }
    `
        : `
        @page { margin: 10mm; }
        html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
        }
        .clinic-print-sheet {
            width: 100% !important;
            margin: 0 auto 8mm auto !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            color: #0f172a !important;
        }
        .text-muted-foreground {
            color: #475569 !important;
        }
    `;

    const markup = sheets.map((sheet) => sheet.outerHTML).join('\n');

    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    ${styles}
    <style>${pageRules}</style>
</head>
<body>${markup}</body>
</html>`);
    doc.close();

    const cleanup = () => {
        win.removeEventListener('afterprint', cleanup);
        window.setTimeout(() => iframe.remove(), 250);
    };

    win.addEventListener('afterprint', cleanup);

    const runPrint = () => {
        win.focus();
        win.print();
    };

    if (doc.readyState === 'complete') {
        window.setTimeout(runPrint, 150);
    } else {
        iframe.addEventListener(
            'load',
            () => window.setTimeout(runPrint, 150),
            {
                once: true,
            },
        );
    }
}
