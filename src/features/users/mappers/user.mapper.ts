import type { User } from "../entities/user.entity";
import type { UserResponse } from "../types/get-users-response.interface";

export class UserMapper {
    static fromResponseToEntity(response: UserResponse): User {
        return {
            id: response.id,
            name: response.name,
            lastName: response.lastName,
            email: response.email,
            createdAt: new Date(response.createdAt),
        };
    }
}
