import { 
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsUUID, 
  Matches,
  IsPhoneNumber
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email must be valid' })
  email: string;

  @IsOptional()
  @IsPhoneNumber(null)
  phone?: string;

  @IsUUID('4', { message: 'organizationId must be a valid UUID' })
    @IsOptional()
  organizationId: string;
}
