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

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  name: string;

  @IsEmail({}, { message: 'Email must be valid' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @IsNotEmpty({ message: 'Password is required' })
  password: string;

  @IsOptional()
  @IsPhoneNumber(null)
  phone?: string;

  @IsUUID('4', { message: 'organizationId must be a valid UUID' })
  @IsNotEmpty({ message: 'organizationId is required' })
  organizationId: string;
}
