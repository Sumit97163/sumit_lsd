"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const otp_service_1 = require("./otp.service");
const email_service_1 = require("../email/email.service");
const jwt_1 = require("@nestjs/jwt");
let AuthService = class AuthService {
    constructor(userRepository, otpService, emailService, jwtService) {
        this.userRepository = userRepository;
        this.otpService = otpService;
        this.emailService = emailService;
        this.jwtService = jwtService;
    }
    async register(registerDto) {
        const { email, phoneNumber, password, name } = registerDto;
        const user = this.userRepository.create({ email, phoneNumber, password, name });
        await this.userRepository.save(user);
        await this.otpService.sendEmailVerificationOtp(email);
    }
    async login(loginDto) {
        const { emailOrPhone, password } = loginDto;
        const user = await this.userRepository.findOne({ where: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }] });
        if (!user || !(await user.validatePassword(password))) {
            throw new Error('Invalid credentials');
        }
        const isNewUser = user.isNewUser;
        const accessToken = this.jwtService.sign({ id: user.id });
        return { accessToken, isNewUser };
    }
    async verifyEmail(otp, email) {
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
};
AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        otp_service_1.OtpService,
        email_service_1.EmailService,
        jwt_1.JwtService])
], AuthService);
exports.AuthService = AuthService;
