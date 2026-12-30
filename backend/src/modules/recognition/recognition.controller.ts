import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { Public } from '../../common/decorators/auth.decorators';
import { RecognizeLandmarkDto } from './dto/recognition.dto';
import { RecognitionService } from './recognition.service';

@Controller('recognition')
export class RecognitionController {
  constructor(private readonly recognitionService: RecognitionService) {}

  @Public()
  @Post('match')
  @HttpCode(HttpStatus.OK)
  match(@Body() dto: RecognizeLandmarkDto) {
    return this.recognitionService.match(dto);
  }
}
