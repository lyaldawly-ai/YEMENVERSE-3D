import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { LandmarkCategory, PublicationStatus } from '@prisma/client';

export class CreateLandmarkDto {
  @IsString()
  @IsNotEmpty({ message: 'المعرف اللطيف (slug) مطلوب.' })
  slug: string;

  @IsString()
  @IsNotEmpty({ message: 'المحافظة مطلوبة.' })
  governorateId: string;

  @IsString()
  @IsNotEmpty({ message: 'اسم المعلم بالعربية مطلوب.' })
  nameAr: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsEnum(LandmarkCategory, { message: 'تصنيف المعلم غير صالح.' })
  category: LandmarkCategory;

  @IsOptional()
  @IsString()
  district?: string;

  @IsString()
  @IsNotEmpty({ message: 'الملخص مطلوب.' })
  summary: string;

  @IsString()
  @IsNotEmpty({ message: 'الوصف التفصيلي مطلوب.' })
  description: string;

  @IsString()
  @IsNotEmpty({ message: 'وصف الموقع مطلوب.' })
  locationDescription: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  mapSource?: string;

  @IsOptional()
  @IsString()
  historicalPeriod?: string;

  @IsOptional()
  @IsString()
  constructionYear?: string;

  @IsOptional()
  @IsBoolean()
  isDateVerified?: boolean;

  @IsOptional()
  @IsString()
  coverImageUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recognitionKeywords?: string[];

  @IsOptional()
  @IsBoolean()
  isRecognitionReady?: boolean;

  @IsOptional()
  @IsBoolean()
  hasIndoorTour?: boolean;

  @IsOptional()
  @IsBoolean()
  indoorTourAuthorized?: boolean;
}

export class UpdateLandmarkDto {
  @IsOptional()
  @IsString()
  governorateId?: string;

  @IsOptional()
  @IsString()
  nameAr?: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsOptional()
  @IsEnum(LandmarkCategory)
  category?: LandmarkCategory;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  locationDescription?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  mapSource?: string;

  @IsOptional()
  @IsString()
  historicalPeriod?: string;

  @IsOptional()
  @IsString()
  constructionYear?: string;

  @IsOptional()
  @IsBoolean()
  isDateVerified?: boolean;

  @IsOptional()
  @IsString()
  coverImageUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recognitionKeywords?: string[];

  @IsOptional()
  @IsBoolean()
  isRecognitionReady?: boolean;

  @IsOptional()
  @IsBoolean()
  hasIndoorTour?: boolean;

  @IsOptional()
  @IsBoolean()
  indoorTourAuthorized?: boolean;

  @IsOptional()
  @IsEnum(PublicationStatus)
  status?: PublicationStatus;
}
