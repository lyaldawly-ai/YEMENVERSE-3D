import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateHotspotDto {
  @IsString()
  @IsNotEmpty({ message: 'معرف المعلم مطلوب.' })
  landmarkId: string;

  @IsString()
  @IsNotEmpty({ message: 'عنوان النقطة التفاعلية مطلوب.' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'وصف النقطة التفاعلية مطلوب.' })
  description: string;

  @IsString()
  @IsNotEmpty({ message: 'المصدر المرجعي للنقطة إلزامي.' })
  sourceName: string;

  @IsNumber()
  posX: number;

  @IsNumber()
  posY: number;

  @IsNumber()
  posZ: number;
}
