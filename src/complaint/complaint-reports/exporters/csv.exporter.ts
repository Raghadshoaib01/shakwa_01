import { Injectable } from "@nestjs/common";
import { Parser } from 'json2csv';
import { Response } from 'express';

@Injectable()
export class CsvExporter {
  export(data: any[], res: Response) {
    const flatData = data.flatMap(c =>
      c.timeline.map(t => ({
        complaintId: c.complaintId,
        status: c.status,
        organization: c.organization,
        type: c.type,
        action: t.action,
        message: t.message,
        by: t.by,
        date: t.at,
      })),
    );

    const parser = new Parser();
    const csv = parser.parse(flatData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=complaints-report.csv',
    );

    res.send(csv);
  }
}
