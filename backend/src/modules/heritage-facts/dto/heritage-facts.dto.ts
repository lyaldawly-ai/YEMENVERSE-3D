import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateHeritageFactDto {
  @IsString()
  @IsNotEmpty({ message: 'معرف المعلم مطلوب.' })
  landmarkId: string;

  @IsString()
  @IsNotEmpty({ message: 'عنوان المعلومة مطلوب.' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'نص المعلومة مطلوب.' })
  content: string;

  @IsOptional()
  @IsString()
  approximateDate?: string;

  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @IsString()
  @IsNotEmpty({ message: 'المصدر المرجعي إلزامي لتوثيق المعلومة.' })
  sourceName: string;

  @IsOptional()
  @IsString()
  sourceUrl?: string;
}

export class UpdateHeritageFactDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  approximateDate?: string;

  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @IsOptional()
  @IsString()
  sourceName?: string;

  @IsOptional()
  @IsString()
  sourceUrl?: string;
}
