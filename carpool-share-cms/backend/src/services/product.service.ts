import { AppDataSource } from '../config/database';
import { Product, ProductCategory } from '../entities/Product';
import { AppError } from '../utils/AppError';
import { v4 as uuidv4 } from 'uuid';

export class ProductService {
  private productRepository = AppDataSource.getRepository(Product);

  async createProduct(data: Partial<Product>) {
    const product = this.productRepository.create({
      ...data,
      id: uuidv4(),
    });

    await this.productRepository.save(product);
    return product;
  }

  async updateProduct(id: string, data: Partial<Product>) {
    const product = await this.productRepository.findOne({
      where: { id },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    Object.assign(product, data);
    await this.productRepository.save(product);
    return product;
  }

  async deleteProduct(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['carpools'],
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.carpools && product.carpools.length > 0) {
      throw new AppError('Cannot delete product with active carpools', 400);
    }

    await this.productRepository.remove(product);
    return { message: 'Product deleted successfully' };
  }

  async getProduct(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return product;
  }

  async getProducts(query: {
    page?: number;
    limit?: number;
    category?: ProductCategory;
    search?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.productRepository.createQueryBuilder('product');

    if (category) {
      queryBuilder.andWhere('product.category = :category', { category });
    }

    if (search) {
      queryBuilder.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('product.isActive = :isActive', { isActive });
    }

    queryBuilder
      .orderBy(`product.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [products, total] = await queryBuilder.getManyAndCount();

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProductStats() {
    const stats = await this.productRepository
      .createQueryBuilder('product')
      .select('product.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .addSelect('AVG(product.originalPrice)', 'avgPrice')
      .groupBy('product.category')
      .getRawMany();

    const totalProducts = await this.productRepository.count();
    const activeProducts = await this.productRepository.count({
      where: { isActive: true },
    });

    return {
      totalProducts,
      activeProducts,
      byCategory: stats,
    };
  }
}