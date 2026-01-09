import { IsNotEmpty, IsString } from 'class-validator';

export class CreateComplaintTypeDto {
  @IsNotEmpty({ message: 'Name is required' })
  @IsString()
  name: string;
}
