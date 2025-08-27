import { Controller, Post, Body } from '@nestjs/common';
import { EmailService } from './email.service';
import { VerifyEmailDto } from '../common/dto/verify-email.dto';

@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('verify')
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    return this.emailService.sendVerificationEmail(verifyEmailDto);
  }
}