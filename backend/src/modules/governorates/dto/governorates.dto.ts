import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateGovernorateDto {
  @IsString()
  @IsNotEmpty({ message: 'المعرف اللطيف (slug) مطلوب.' })
  slug: string;

  @IsString()
  @IsNotEmpty({ message: 'اسم المحافظة بالعربية مطلوب.' })
  nameAr: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsString()
  @IsNotEmpty({ message: 'وصف المحافظة مطلوب.' })
  description: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class UpdateGovernorateDto {
  @IsOptional()
  @IsString()
  nameAr?: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
