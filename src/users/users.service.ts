import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from './users.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  createUser(name: string, email: string, password: string) {
    const newUser = this.repo.create({ name, email, password });
    return this.repo.save(newUser);
  }

  async findUser(id: string) {
    const user = await this.repo.findOne({
      where: { id },
    });
    if (!user) {
      return null;
    }
    return user;
  }

  findByEmail(email: string) {
    return this.repo.findOne({
      where: { email },
    });
  }

  async updateUser(id: string, attrs: Partial<User>) {
    const user = await this.findUser(id);
    if (!user) {
      throw new NotFoundException('User Not Found!');
    }

    Object.assign(user, attrs);
    return this.repo.save(user);
  }

  async deleteUser(id: string) {
    const user = await this.findUser(id);
    if (!user) {
      throw new NotFoundException('User Not Found!');
    }

    user.isActive = false;
    return this.repo.save(user);
  }

  async findUserForAuth(email: string) {
    return await this.repo.findOne({
      where: { email },
      select: ['id', 'email', 'password', 'name', 'isActive'], // explicitly request the hash
    });
  }

  findActiveUsers() {
    return this.repo.find({
      where: { isActive: true },
    });
  }
}
