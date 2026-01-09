// src/complaint/dto/update-status.dto.ts
import { IsEnum, IsInt, IsNotEmpty, Min } from 'class-validator';
import { ComplaintStatus } from '../entities/complaint.entity';

export class UpdateStatusDto {
  @IsEnum(ComplaintStatus, {
  message: ({ value }) =>
    `Invalid status "${value}". Allowed values are: ${Object.values(ComplaintStatus).join(', ')}`,
})
  status: ComplaintStatus;

    @IsNotEmpty()
  @IsInt()
  @Min(0)
    version: number;

}
