import { Module } from '@nestjs/common';
import { HotspotsController } from './hotspots.controller';

@Module({
  controllers: [HotspotsController],
})
export class HotspotsModule {}
