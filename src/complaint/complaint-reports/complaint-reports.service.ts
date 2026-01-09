import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Complaint } from '../entities/complaint.entity';
import { ComplaintReportDto } from './dto/complaint-report-filter.dto';
import { CsvExporter } from './exporters/csv.exporter';
import { PdfExporter } from './exporters/pdf.exporter';
import { Response } from 'express';

@Injectable()
export class ComplaintReportService {
  constructor(
    @InjectRepository(Complaint)
    private readonly complaintRepo: Repository<Complaint>,
    private readonly csvExporter: CsvExporter,
    private readonly pdfExporter: PdfExporter,
  ) {}

  async generate(dto: ComplaintReportDto, res: Response) {
    const reportData = await this.buildReport(dto);
 if (!reportData || reportData.length === 0) {
    return res.status(200).json({
      message: 'No data found for the given filters',
      data: [],
    });
  }
    if (dto.export === 'csv') {
      return this.csvExporter.export(reportData, res);
    }

    return this.pdfExporter.export(reportData, res);
  }

  private async buildReport(dto: ComplaintReportDto) {
    const qb = this.complaintRepo.createQueryBuilder('c')
      .leftJoinAndSelect('c.organization', 'org')
      .leftJoinAndSelect('c.type', 'type')
      .leftJoinAndSelect('c.user', 'user')
      .leftJoinAndSelect('c.timeline', 'timeline')
      .leftJoinAndSelect('timeline.performedBy', 'actor');

    if (dto.status) {
      qb.andWhere('c.status = :status', { status: dto.status });
    }

    if (dto.from) {
      qb.andWhere('c.createdAt >= :from', { from: dto.from });
    }

    if (dto.to) {
      qb.andWhere('c.createdAt <= :to', { to: dto.to });
    }

    const complaints = await qb.getMany();

    return complaints.map(c => ({
      complaintId: c.id,
      status: c.status,
      createdAt: c.createdAt,
      organization: c.organization?.name,
      type: c.type?.name,
      submittedBy: c.user.name,
      timeline: (c.timeline ?? []).map(t => ({
        action: t.action,
        message: t.message,
        by: t.performedBy.name,
        at: t.createdAt,
      })),
    }));
  }
}
