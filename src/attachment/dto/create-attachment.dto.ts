import { IsUUID, IsString } from 'class-validator';

export class CreateAttachmentDto {
  @IsUUID()
  complaintId: string;

  @IsString()
  filename: string;

  @IsString()
  filepath: string;
}
