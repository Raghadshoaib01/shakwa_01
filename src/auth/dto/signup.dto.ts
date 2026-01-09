import { IsEmail, IsNotEmpty, MinLength, IsPhoneNumber, IsOptional, IsString } from 'class-validator';

export class SignupDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsPhoneNumber(null)  // إذا تم إدخاله، يتحقق من صحته
  phone?: string;

   // ✅ جديد – اختياري (Mobile فقط)
  @IsOptional()
  @IsString()
  deviceToken?: string;
}
