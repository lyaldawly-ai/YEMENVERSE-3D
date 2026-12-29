import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { MediaType } from '@prisma/client';

export class CreateMediaAssetDto {
  @IsString()
  @IsNotEmpty({ message: 'معرف المعلم مطلوب.' })
  landmarkId: string;

  @IsEnum(MediaType, { message: 'نوع الوسائط غير صالح.' })
  type: MediaType;

  @IsString()
  @IsNotEmpty({ message: 'عنوان الوسائط مطلوب.' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'رابط أو مسار الملف مطلوب.' })
  fileUrl: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsInt()
  fileSizeBytes?: number;

  @IsString()
  @IsNotEmpty({ message: 'بيان الترخيص وحقوق الاستخدام إلزامي.' })
  license: string;

  @IsOptional()
  @IsString()
  authorCredit?: string;

  @IsOptional()
  @IsBoolean()
  isAuthorized?: boolean;

  @IsOptional()
  @IsString()
  qualityLevel?: string;

  @IsOptional()
  @IsInt()
  sceneOrder?: number;

  @IsOptional()
  @IsString()
  description?: string;
}
