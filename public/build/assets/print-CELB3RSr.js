function e(e){let t=Array.from(document.querySelectorAll(`.clinic-print-sheet`));if(t.length===0){window.print();return}let n=document.createElement(`iframe`);n.style.position=`fixed`,n.style.right=`0`,n.style.bottom=`0`,n.style.width=`0`,n.style.height=`0`,n.style.border=`0`,n.setAttribute(`aria-hidden`,`true`),document.body.appendChild(n);let r=n.contentDocument,i=n.contentWindow;if(!r||!i){n.remove(),window.print();return}let a=Array.from(document.querySelectorAll(`link[rel="stylesheet"], style`)).map(e=>e.outerHTML).join(`
`),o=e?.paperWidthMm,s=typeof o==`number`&&o>0,c=s?Math.max(48,o-4):0,l=s?`
        @page {
            size: ${o}mm auto;
            margin: 2mm;
        }
        html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 auto !important;
            padding: 0 !important;
            width: ${c}mm !important;
            max-width: ${c}mm !important;
            height: auto !important;
            overflow: visible !important;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .clinic-print-sheet {
            width: 100% !important;
            max-width: ${c}mm !important;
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
    `:`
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
    `,u=t.map(e=>e.outerHTML).join(`
`);r.open(),r.write(`<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    ${a}
    <style>${l}</style>
</head>
<body>${u}</body>
</html>`),r.close();let d=()=>{i.removeEventListener(`afterprint`,d),window.setTimeout(()=>n.remove(),250)};i.addEventListener(`afterprint`,d);let f=()=>{i.focus(),i.print()};r.readyState===`complete`?window.setTimeout(f,150):n.addEventListener(`load`,()=>window.setTimeout(f,150),{once:!0})}export{e as t};