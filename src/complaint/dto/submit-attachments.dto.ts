import { IsOptional, IsString } from "class-validator";

export class SubmitAttachmentsDto {
  @IsOptional()
  @IsString()
  note?: string;
}
