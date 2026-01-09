import { IsNotEmpty, IsString, IsArray, ArrayMinSize } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  // يجب إدخال نوع شكوى واحد على الأقل
  @IsArray()
  @ArrayMinSize(1)
  complaintTypes: string[]; // فقط أسماء الأنواع
}
