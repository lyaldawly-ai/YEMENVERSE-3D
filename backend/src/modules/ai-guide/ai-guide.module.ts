import { Module } from '@nestjs/common';
import { AiGuideController } from './ai-guide.controller';

@Module({
  controllers: [AiGuideController],
})
export class AiGuideModule {}
