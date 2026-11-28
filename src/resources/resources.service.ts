import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Resource, ResourceDocument } from './schemas/resource.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import {
  CreateResourceDTO,
  GetAllResourcesAdminDTO,
  UpdateResourceDTO,
} from './dto/resources-admin.dto';
import { isDurationValid } from 'src/common/helpers';

@Injectable()
export class ResourcesService {
  constructor(
    @InjectModel(Resource.name)
    private readonly resourceModel: Model<ResourceDocument>,
  ) {}

  readonly ITEMS_PER_PAGE = 15;

  async getResource(id: string) {
    const resource = await this.resourceModel.find({ _id: id, deleted: false });
    if (!resource) throw new NotFoundException('This resource is not existed');
    return resource;
  }

  async getAllResourcesAdmin(filters: GetAllResourcesAdminDTO) {
    const page = filters.page || 1;
    const results = await this.resourceModel
      .find({ deleted: false })
      .sort({ createdAt: filters.dateOrder })
      .skip((page - 1) * this.ITEMS_PER_PAGE)
      .limit(this.ITEMS_PER_PAGE);
    return results;
  }

  async createResource(body: CreateResourceDTO) {
    const isOpenHoursValid = isDurationValid(
      body.operatingHours.openTime,
      body.operatingHours.closeTime,
    );
    if (!isOpenHoursValid)
      throw new BadRequestException(
        'Please make sure to enter valid working hours',
      );
    const similarResource = await this.resourceModel.findOne({
      name: body.name,
    });
    if (similarResource?.name)
      throw new BadRequestException(
        'There is an existing resource with the same name',
      );
    await this.resourceModel.create(body);
    return;
  }

  async updateResource(id: string, body: UpdateResourceDTO) {
    const isOpenHoursValid = isDurationValid(
      body.operatingHours.openTime,
      body.operatingHours.closeTime,
    );
    if (!isOpenHoursValid)
      throw new BadRequestException(
        'Please make sure to enter valid working hours',
      );
    const updatedResource = await this.resourceModel.updateOne(
      { _id: id, deleted: false },
      { $set: body },
    );
    if (updatedResource.matchedCount === 0)
      throw new NotFoundException('This resource is not existed');
    return;
  }

  async deleteResource(id: string) {
    const deletedResource = await this.resourceModel.updateOne(
      { _id: id },
      { $set: { deleted: true } },
    );
    if (deletedResource.matchedCount === 0)
      throw new NotFoundException('This resource is not existed');
    return;
  }

  async searchResource(name: string) {
    const resources = await this.resourceModel.find({
      name: { $regex: name, $options: 'i' },
      deleted: false,
    });
    return resources;
  }
}
