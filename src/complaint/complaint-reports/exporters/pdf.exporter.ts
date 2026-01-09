import { Injectable } from '@nestjs/common';
import { Response } from 'express';
const PDFDocument = require('pdfkit');

@Injectable()
export class PdfExporter {
  export(data: any[], res: Response) {
    const doc = new PDFDocument({ margin: 40 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=complaints-report.pdf',
    );

    // ربط الـ PDF بالـ response
    doc.pipe(res);

    // محتوى حقيقي
    doc.fontSize(18).text('Complaints Report', { align: 'center' });
    doc.moveDown();

    if (!data.length) {
      doc.fontSize(12).text('No complaints found for the selected filters.');
    }

    data.forEach(c => {
      doc.fontSize(12).text(`Complaint ID: ${c.complaintId}`);
      doc.text(`Status: ${c.status}`);
      doc.text(`Organization: ${c.organization}`);
      doc.text(`Submitted by: ${c.submittedBy}`);
      doc.moveDown();

      c.timeline.forEach(t => {
        doc.fontSize(10).text(
          `- ${t.action}: ${t.message} (${t.by})`,
        );
      });

      doc.moveDown().moveDown();
    });

    doc.end();
  }
}
