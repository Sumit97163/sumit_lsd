import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { LoginDto } from '../common/dto/login.dto';
import { RegisterDto } from '../common/dto/register.dto';
import { OtpService } from './otp.service';
import { EmailService } from '../email/email.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly otpService: OtpService,
        private readonly emailService: EmailService,
        private readonly jwtService: JwtService,
    ) {}

    async register(registerDto: RegisterDto): Promise<void> {
        const { email, phoneNumber, password, name } = registerDto;
        const user = this.userRepository.create({ email, phoneNumber, password, name });
        await this.userRepository.save(user);
        await this.otpService.sendEmailVerificationOtp(email);
    }

    async login(loginDto: LoginDto): Promise<{ accessToken: string; isNewUser: boolean }> {
        const { emailOrPhone, password } = loginDto;
        const user = await this.userRepository.findOne({ where: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }] });

        if (!user || !(await user.validatePassword(password))) {
            throw new Error('Invalid credentials');
        }

        const isNewUser = user.isNewUser;
        const accessToken = this.jwtService.sign({ id: user.id });

        return { accessToken, isNewUser };
    }

    async verifyEmail(otp: string, email: string): Promise<void> {
        const isValid = await this.otpService.verifyEmailOtp(email, otp);
        if (!isValid) {
            throw new Error('Invalid OTP');
        }
        const user = await this.userRepository.findOne({ where: { email } });
        if (user) {
            user.isNewUser = false;
            await this.userRepository.save(user);
        }
    }
}