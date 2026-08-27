import {ElementRef, Injectable} from "@angular/core";

@Injectable({providedIn: "root"})
export class SalePrintService {

  async print(sale: ElementRef) {
    const head = document.head.innerHTML;
    const classList = Array.from(document.body.classList).join(" ");
    const baseTag = `<base href="${window.location.origin}/">`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.top = "-10000px";
    iframe.style.left = "0";
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = "none";
    iframe.style.visibility = "hidden";
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      console.error("Cannot access iframe document");
      return;
    }
    const fullHtml = `
      <html>
        <head>
          ${baseTag}
          ${head}
        <style>
             @page {
              size: A4;
              margin: 0;
            }

            html, body {
              margin: 0;
              padding: 0;
              width: 100%;
              min-width: 8.27in !important;
              height: auto !important;
              overflow: visible !important;
            }

            .print-root {
              display: flex;
              justify-content: center;
              align-items: flex-start;
              width: 100%;
              min-height: 100%;
              box-sizing: border-box;
              overflow: visible;
            }


          </style>
        </head>
        <body class="${classList}">
         <div class="print-root">
              ${sale.nativeElement.innerHTML}
         </div>
        </body>
      </html>
    `;

    doc.open();
    doc.write(fullHtml);
    doc.close();

    const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
    await Promise.all(
      links.map(link =>
        new Promise<void>(resolve => {
          if ((link as any).sheet) return resolve();
          link.addEventListener('load', () => resolve());
          link.addEventListener('error', () => resolve());
        })
      )
    );

    const images = Array.from(doc.images);
    await Promise.all(
      images.map(img =>
        new Promise<void>(resolve => {
          if (img.complete) return resolve();
          img.addEventListener('load', () => resolve());
          img.addEventListener('error', () => resolve());
        })
      )
    );

    if ((doc as any).fonts?.ready) {
      await (doc as any).fonts.ready;
    }

    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    await new Promise<void>(resolve => setTimeout(resolve, 200));

    const win = iframe.contentWindow!;
    win.focus();
    win.print();
  }
}
