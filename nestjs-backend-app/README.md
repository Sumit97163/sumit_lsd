# NestJS Backend Application

This project is a backend application built with NestJS, utilizing PostgreSQL as the database, TypeORM for database interactions, and JWT for authentication. The application includes user registration and login functionalities, with support for both email and phone number authentication.

## Features

- User registration with email verification via OTP.
- Login using either email or phone number.
- OTP generation and sending for phone number authentication.
- JWT-based authentication for secure access to protected routes.
- User management functionalities.

## Project Structure

```
nestjs-backend-app
├── src
│   ├── app.module.ts
│   ├── main.ts
│   ├── auth
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
│   │   └── otp.service.ts
│   ├── users
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── user.entity.ts
│   ├── email
│   │   ├── email.module.ts
│   │   ├── email.service.ts
│   │   └── email.controller.ts
│   ├── database
│   │   ├── database.module.ts
│   │   └── typeorm.config.ts
│   ├── common
│   │   ├── dto
│   │   │   ├── login.dto.ts
│   │   │   ├── register.dto.ts
│   │   │   └── verify-email.dto.ts
│   │   └── interfaces
│   │       └── user.interface.ts
│   └── config
│       └── jwt.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd nestjs-backend-app
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up your PostgreSQL database and update the database configuration in `src/database/typeorm.config.ts`.

4. Run the application:
   ```
   npm run start
   ```

## API Endpoints

### Authentication

- **POST /auth/register**: Register a new user.
- **POST /auth/login**: Login using email or phone number.
- **POST /auth/verify-email**: Verify the user's email address using OTP.

### User Management

- **GET /users**: Retrieve all users.
- **GET /users/:id**: Retrieve a user by ID.

## License

This project is licensed under the MIT License.