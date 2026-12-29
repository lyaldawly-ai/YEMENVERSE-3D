import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'الاسم الكامل مطلوب.' })
  fullName: string;

  @IsEmail({}, { message: 'صيغة البريد الإلكتروني غير صحيحة.' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'كلمة المرور يجب أن لا تقل عن 6 أحرف.' })
  password: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'الدور الوظيفي غير صالح.' })
  role?: UserRole;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  fullName?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
