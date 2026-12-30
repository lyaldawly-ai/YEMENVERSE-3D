import { IsOptional, IsString } from 'class-validator';

export class RecognizeLandmarkDto {
  @IsOptional()
  @IsString()
  fileName?: string;

  @IsOptional()
  @IsString()
  hintText?: string;
}
