import { AppDataSource } from '../config/database';
import { Carpool, CarpoolStatus } from '../entities/Carpool';
import { Participant, ParticipantStatus } from '../entities/Participant';
import { User } from '../entities/User';
import { Product } from '../entities/Product';
import { AppError } from '../utils/AppError';
import { NotificationService } from './notification.service';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

export class CarpoolService {
  private carpoolRepository = AppDataSource.getRepository(Carpool);
  private participantRepository = AppDataSource.getRepository(Participant);
  private productRepository = AppDataSource.getRepository(Product);
  private notificationService = new NotificationService();

  async createCarpool(userId: string, data: any) {
    const product = await this.productRepository.findOne({
      where: { id: data.productId, isActive: true },
    });

    if (!product) {
      throw new AppError('Product not found or inactive', 404);
    }

    if (data.totalSeats > product.maxSeats) {
      throw new AppError(`Maximum seats for this product is ${product.maxSeats}`, 400);
    }

    const carpool = this.carpoolRepository.create({
      ...data,
      id: uuidv4(),
      creatorId: userId,
      occupiedSeats: 1,
      status: CarpoolStatus.RECRUITING,
    });

    const savedCarpools = await this.carpoolRepository.save(carpool);
    const savedCarpool = Array.isArray(savedCarpools) ? savedCarpools[0] : savedCarpools;

    // Creator automatically becomes the first participant
    const participant = this.participantRepository.create({
      id: uuidv4(),
      userId,
      carpoolId: savedCarpool.id,
      status: ParticipantStatus.ACTIVE,
      joinDate: new Date(data.startDate),
      expiryDate: data.endDate || dayjs(data.startDate).add(1, 'month').toDate(),
    });

    await this.participantRepository.save(participant);

    return this.getCarpoolDetails(savedCarpool.id);
  }

  async updateCarpool(carpoolId: string, userId: string, data: any) {
    const carpool = await this.carpoolRepository.findOne({
      where: { id: carpoolId },
    });

    if (!carpool) {
      throw new AppError('Carpool not found', 404);
    }

    if (carpool.creatorId !== userId) {
      throw new AppError('Only the creator can update the carpool', 403);
    }

    if (data.totalSeats && data.totalSeats < carpool.occupiedSeats) {
      throw new AppError('Cannot reduce seats below occupied seats', 400);
    }

    Object.assign(carpool, data);
    await this.carpoolRepository.save(carpool);

    return this.getCarpoolDetails(carpoolId);
  }

  async joinCarpool(carpoolId: string, userId: string, data?: any) {
    const carpool = await this.carpoolRepository.findOne({
      where: { id: carpoolId },
      relations: ['product'],
    });

    if (!carpool) {
      throw new AppError('Carpool not found', 404);
    }

    if (carpool.status !== CarpoolStatus.RECRUITING && carpool.status !== CarpoolStatus.ACTIVE) {
      throw new AppError('Carpool is not accepting new participants', 400);
    }

    if (carpool.occupiedSeats >= carpool.totalSeats) {
      throw new AppError('Carpool is full', 400);
    }

    // Check if already participating
    const existingParticipant = await this.participantRepository.findOne({
      where: { carpoolId, userId },
    });

    if (existingParticipant) {
      throw new AppError('You are already a participant', 400);
    }

    const participant = this.participantRepository.create({
      id: uuidv4(),
      userId,
      carpoolId,
      status: ParticipantStatus.ACTIVE,
      joinDate: new Date(),
      expiryDate: carpool.endDate || dayjs().add(1, 'month').toDate(),
      notes: data?.notes,
    });

    await this.participantRepository.save(participant);

    // Update occupied seats count
    carpool.occupiedSeats += 1;
    if (carpool.occupiedSeats === carpool.totalSeats) {
      carpool.status = CarpoolStatus.FULL;
    }
    await this.carpoolRepository.save(carpool);

    // Send notification
    const user = await AppDataSource.getRepository(User).findOne({
      where: { id: userId },
    });
    if (user) {
      await this.notificationService.sendCarpoolJoin(user, carpool);
    }

    return { message: 'Successfully joined carpool', participant };
  }

  async leaveCarpool(carpoolId: string, userId: string) {
    const participant = await this.participantRepository.findOne({
      where: { carpoolId, userId, status: ParticipantStatus.ACTIVE },
    });

    if (!participant) {
      throw new AppError('You are not an active participant', 400);
    }

    const carpool = await this.carpoolRepository.findOne({
      where: { id: carpoolId },
    });

    if (!carpool) {
      throw new AppError('Carpool not found', 404);
    }

    if (carpool.creatorId === userId) {
      throw new AppError('Creator cannot leave their own carpool', 400);
    }

    participant.status = ParticipantStatus.CANCELLED;
    await this.participantRepository.save(participant);

    // Update occupied seats count
    carpool.occupiedSeats -= 1;
    if (carpool.status === CarpoolStatus.FULL) {
      carpool.status = CarpoolStatus.RECRUITING;
    }
    await this.carpoolRepository.save(carpool);

    return { message: 'Successfully left carpool' };
  }

  async getCarpoolDetails(carpoolId: string) {
    const carpool = await this.carpoolRepository
      .createQueryBuilder('carpool')
      .leftJoinAndSelect('carpool.creator', 'creator')
      .leftJoinAndSelect('carpool.product', 'product')
      .leftJoinAndSelect('carpool.participants', 'participants')
      .leftJoinAndSelect('participants.user', 'user')
      .where('carpool.id = :id', { id: carpoolId })
      .getOne();

    if (!carpool) {
      throw new AppError('Carpool not found', 404);
    }

    return carpool;
  }

  async getCarpools(query: any, userId?: string, isPublicAccess: boolean = false) {
    const {
      page = 1,
      limit = 20,
      status,
      productId,
      creatorId,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.carpoolRepository
      .createQueryBuilder('carpool')
      .leftJoinAndSelect('carpool.creator', 'creator')
      .leftJoinAndSelect('carpool.product', 'product');

    // 公开访问时，只返回正在招募的拼车
    if (isPublicAccess) {
      queryBuilder.andWhere('carpool.status = :recruitingStatus', {
        recruitingStatus: CarpoolStatus.RECRUITING,
      });
    }

    if (status) {
      queryBuilder.andWhere('carpool.status = :status', { status });
    }

    if (productId) {
      queryBuilder.andWhere('carpool.productId = :productId', { productId });
    }

    if (creatorId) {
      queryBuilder.andWhere('carpool.creatorId = :creatorId', { creatorId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(carpool.title ILIKE :search OR carpool.description ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    queryBuilder
      .orderBy(`carpool.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [carpools, total] = await queryBuilder.getManyAndCount();

    // 公开访问时，隐藏敏感信息
    let processedCarpools = carpools;
    if (isPublicAccess) {
      processedCarpools = carpools.map(carpool => {
        const carpoolCopy = { ...carpool };
        
        // 隐藏创建者的敏感信息
        if (carpoolCopy.creator) {
          carpoolCopy.creator = {
            id: carpool.creator.id,
            name: carpool.creator.name,
            avatar: carpool.creator.avatar,
          } as any;
        }
        
        // 隐藏参与者的敏感信息
        if (carpoolCopy.participants) {
          carpoolCopy.participants = carpool.participants.map(p => ({
            ...p,
            user: p.user ? {
              id: p.user.id,
              name: p.user.name,
              avatar: p.user.avatar,
            } : null,
          })) as any;
        }
        
        return carpoolCopy;
      });
    }

    return {
      carpools: processedCarpools,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUserCarpools(userId: string, role: 'creator' | 'participant' | 'all' = 'all') {
    const queryBuilder = this.carpoolRepository
      .createQueryBuilder('carpool')
      .leftJoinAndSelect('carpool.product', 'product')
      .leftJoinAndSelect('carpool.participants', 'participants')
      .leftJoinAndSelect('participants.user', 'user');

    if (role === 'creator') {
      queryBuilder.where('carpool.creatorId = :userId', { userId });
    } else if (role === 'participant') {
      queryBuilder
        .where('participants.userId = :userId', { userId })
        .andWhere('participants.status = :status', { status: ParticipantStatus.ACTIVE });
    } else {
      queryBuilder.where(
        '(carpool.creatorId = :userId OR (participants.userId = :userId AND participants.status = :status))',
        { userId, status: ParticipantStatus.ACTIVE }
      );
    }

    return queryBuilder.getMany();
  }

  async removeParticipant(carpoolId: string, participantId: string, requesterId: string) {
    const carpool = await this.carpoolRepository.findOne({
      where: { id: carpoolId },
    });

    if (!carpool) {
      throw new AppError('Carpool not found', 404);
    }

    if (carpool.creatorId !== requesterId) {
      throw new AppError('Only the creator can remove participants', 403);
    }

    const participant = await this.participantRepository.findOne({
      where: { id: participantId, carpoolId },
    });

    if (!participant) {
      throw new AppError('Participant not found', 404);
    }

    if (participant.userId === requesterId) {
      throw new AppError('Creator cannot remove themselves', 400);
    }

    participant.status = ParticipantStatus.REMOVED;
    await this.participantRepository.save(participant);

    carpool.occupiedSeats -= 1;
    if (carpool.status === CarpoolStatus.FULL) {
      carpool.status = CarpoolStatus.RECRUITING;
    }
    await this.carpoolRepository.save(carpool);

    return { message: 'Participant removed successfully' };
  }
}