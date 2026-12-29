import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ReviewDecision } from '@prisma/client';

export class CreateReviewDto {
  @IsString()
  @IsNotEmpty({ message: 'معرف المعلم مطلوب.' })
  landmarkId: string;

  @IsEnum(ReviewDecision, { message: 'قرار المراجعة يجب أن يكون APPROVED أو REJECTED.' })
  decision: ReviewDecision;

  @IsString()
  @IsNotEmpty({ message: 'يجب توضيح سبب القبول أو الرفض.' })
  reason: string;

  @IsOptional()
  @IsString()
  references?: string;
}
