export interface User {
    id: number;
    name: string;
    phoneNumber: string;
    email: string;
    password: string;
    isNewUser: boolean;
    createdAt: Date;
    updatedAt: Date;
}