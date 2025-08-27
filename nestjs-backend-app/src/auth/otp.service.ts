import { Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';
import { SmsService } from '../sms/sms.service'; // Assuming you have an SMS service to send OTPs

@Injectable()
export class OtpService {
  constructor(private readonly smsService: SmsService) {}

  async generateOtp(phoneNumber: string): Promise<number> {
    const otp = randomInt(100000, 999999); // Generate a 6-digit OTP
    await this.smsService.sendOtp(phoneNumber, otp); // Send OTP via SMS
    return otp;
  }

  async verifyOtp(inputOtp: number, generatedOtp: number): Promise<boolean> {
    return inputOtp === generatedOtp; // Simple verification logic
  }
}