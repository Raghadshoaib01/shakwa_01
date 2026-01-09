import { IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ComplaintStatus } from '../../entities/complaint.entity';

export class ComplaintReportDto {
  @IsEnum(['csv', 'pdf'])
  export: 'csv' | 'pdf';

  @IsOptional()
  @IsEnum(ComplaintStatus)
  status?: ComplaintStatus;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

organizationId?: string;
typeId?: string;

}
