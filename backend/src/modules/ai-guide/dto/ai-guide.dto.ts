import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AskGuideDto {
  @IsOptional()
  @IsString()
  landmarkId?: string;

  @IsString()
  @IsNotEmpty({ message: 'يرجى كتابة السؤال.' })
  question: string;
}
