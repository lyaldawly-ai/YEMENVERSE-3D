import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { Public } from '../../common/decorators/auth.decorators';
import { AskGuideDto } from './dto/ai-guide.dto';
import { AiGuideService } from './ai-guide.service';

@Controller('ai-guide')
export class AiGuideController {
  constructor(private readonly aiGuideService: AiGuideService) {}

  @Public()
  @Post('ask')
  @HttpCode(HttpStatus.OK)
  ask(@Body() dto: AskGuideDto) {
    return this.aiGuideService.ask(dto);
  }
}
