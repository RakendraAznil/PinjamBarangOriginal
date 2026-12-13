import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { GenerateItemDto } from './dto/generate-item.dto';

// Trust Boundary 1: Wajib autentikasi Bearer JWT + Rate Limiting ketat (maks 10 request / 60 detik)
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('generate-item')
  generateItem(@Body() generateItemDto: GenerateItemDto) {
    return this.aiService.generateItemDraft(generateItemDto);
  }
}
