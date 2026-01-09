import { Body, Controller, Post, Res, UseGuards } from "@nestjs/common";
import { Roles } from "src/common/decorators/roles.decorator";
import { UserRole } from "src/user/user-role.enum";
import { ComplaintReportService } from "./complaint-reports.service";
import { ComplaintReportDto } from "./dto/complaint-report-filter.dto";
import { Response } from 'express';
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { RolesGuard } from "src/common/guards/roles.guard";

@Controller('complaints-report')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class ComplaintReportController {
  constructor(
    private readonly reportService: ComplaintReportService,
  ) {}

  @Post()
  async generateReport(
    @Body() dto: ComplaintReportDto,
    @Res() res: Response,
  ) {
    return this.reportService.generate(dto, res);
  }
}