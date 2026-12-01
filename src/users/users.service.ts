import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { UpdateUserProfileDTO } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  readonly ITEMS_PER_PAGE = 15;

  async findUser(email: string): Promise<UserDocument> {
    return this.userModel
      .findOne(
        { email: email.toLowerCase() },
        { email: 1, password: 1, role: 1, isActive: 1 },
      )
      .exec();
  }

  async isUserActive(id: string): Promise<boolean> {
    if (!id) return false;
    const user = await this.userModel.findById(id);
    if (!user || !user.isActive) return false;
    return true;
  }

  async getUserProfile(id: string) {
    const user = await this.userModel.findById(id).select('-password');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateUserProfile(id: string, body: UpdateUserProfileDTO) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, { $set: body }, { new: true })
      .select('-password');
    return updatedUser;
  }

  async getAllUsers(page: number = 1) {
    const [users, total] = await Promise.all([
      this.userModel
        .find()
        .select('-password')
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.userModel.countDocuments(),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: users,
      meta: { pages: totalPages, page, total },
    };
  }

  async toggleUserStatus(id: string, isActive: boolean) {
    const user = await this.userModel.updateOne({ _id: id }, { isActive });
    if (!user.matchedCount) throw new NotFoundException('User not found');
    return user;
  }

  async acceptAdmin(email: string) {
    const user = await this.userModel.findOne({ email: email.toLowerCase() });
    if (!user) throw new NotFoundException('User not found');
    if (user.isActive) throw new BadRequestException('Admin is already active');
    user.isActive = true;
    await user.save();
    return user;
  }
}
