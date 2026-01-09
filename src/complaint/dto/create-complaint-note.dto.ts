import { IsNotEmpty, IsString } from 'class-validator';

export class CreateComplaintNoteDto {
  @IsString()
  @IsNotEmpty()
  note: string;
}
