import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ReportStatus, ReportType } from '@prisma/client';

export class CreateReportDto {
  @IsString()
  @IsNotEmpty({ message: 'معرف المعلم مطلوب.' })
  landmarkId: string;

  @IsEnum(ReportType, { message: 'نوع البلاغ غير صالح.' })
  type: ReportType;

  @IsString()
  @IsNotEmpty({ message: 'وصف البلاغ مطلوب.' })
  description: string;
}

export class UpdateReportStatusDto {
  @IsEnum(ReportStatus, { message: 'حالة البلاغ غير صالحة.' })
  status: ReportStatus;

  @IsOptional()
  @IsString()
  resolution?: string;
}
