// dto/request-attachments.dto.ts
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RequestAttachmentsDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  message: string; // سبب طلب المرفقات
}
