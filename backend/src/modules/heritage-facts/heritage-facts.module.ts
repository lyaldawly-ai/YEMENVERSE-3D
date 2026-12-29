import { Module } from '@nestjs/common';
import { HeritageFactsService } from './heritage-facts.service';
import { HeritageFactsController } from './heritage-facts.controller';

@Module({
  controllers: [HeritageFactsController],
  providers: [HeritageFactsService],
  exports: [HeritageFactsService],
})
export class HeritageFactsModule {}
