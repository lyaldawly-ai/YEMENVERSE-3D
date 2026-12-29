import { IsEmail, IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'الاسم الكامل مطلوب.' })
  @MaxLength(120)
  fullName: string;

  @IsEmail({}, { message: 'صيغة البريد الإلكتروني غير صحيحة.' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.' })
  @MaxLength(100)
  password: string;
}

export class LoginDto {
  @IsEmail({}, { message: 'صيغة البريد الإلكتروني غير صحيحة.' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'كلمة المرور مطلوبة.' })
  password: string;
}
