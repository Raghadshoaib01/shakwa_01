import { IsEmail, IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class OtpVerifyDto {
  @IsEmail({}, { message: 'Email must be valid' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString({ message: 'OTP code must be a string' })
  @IsNotEmpty({ message: 'OTP code is required' })
  @Matches(/^\d+$/, { message: 'OTP code must contain only numbers' })
  @Length(4, 6, { message: 'OTP code must be between 4 and 6 digits' })
  code: string;
}
