import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PopulateOptions, Types } from 'mongoose';
import {
  ManualDiscountType,
  Order,
  OrderDocument,
  OrderItemStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  canTransitionOrderStatus,
} from '../../schemas/order.schema';
import {
  Restaurant,
  RestaurantDocument,
} from '../../schemas/restaurant.schema';
import {
  Organization,
  OrganizationDocument,
} from '../../schemas/organization.schema';
import {
  Subscription,
  SubscriptionDocument,
} from '../../schemas/subscription.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderItemDto } from './dto/create-order.dto';
import { UpdateOrderItemsDto } from './dto/update-order-items.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { UpdatePaymentMethodDto } from './dto/update-payment-method.dto';
import { CancelOrderItemDto } from './dto/cancel-order-item.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { getDateRangeFromQuery } from '../../common/utils/date-range';
import { PaymentsService } from '../payments/payments.service';
import { Payment, PaymentDocument } from '../../schemas/payment.schema';
import { Table, TableDocument } from '../../schemas/table.schema';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  OrderCreatedEvent,
  OrderEvent,
  OrderPaymentStatusChangedEvent,
  OrderStatusChangedEvent,
  OrderUpdatedEvent,
} from '../../common/events/order-events';
import { OrderStatisticsService } from '../order-statistics/order-statistics.service';
import { CouponsService } from '../coupons/coupons.service';
import { Role } from '../../common/decorators';
import { roundTo3 } from '../../common/utils/precision';
import { computeTaxBreakdown } from '../../common/utils/tax';

@Injectable()
export class OrdersService {
  private readonly orderRelationPopulate: PopulateOptions[] = [
    {
      path: 'restaurantId',
      select:
        'name slug owner_name restaurant_type description logo address phone email gst_no vat_no cr_number receipt_header_note taxEnabled taxRate taxType vatEnabled vatRate vatType isActive menuPdf organizationId',
    },
    {
      path: 'tableId',
      select: 'tableNumber capacity restaurantId qrCode isActive',
    },
  ];

  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
    @InjectModel(Organization.name)
    private organizationModel: Model<OrganizationDocument>,
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<SubscriptionDocument>,
    @InjectModel(Payment.name)
    private paymentModel: Model<PaymentDocument>,
    @InjectModel(Table.name)
    private tableModel: Model<TableDocument>,
    private paymentsService: PaymentsService,
    private eventEmitter: EventEmitter2,
    private orderStatisticsService: OrderStatisticsService,
    private couponsService: CouponsService,
  ) {}

  private toObjectId(
    value: string | Types.ObjectId | null | undefined,
    fieldName: string,
  ) {
    if (!value) {
      throw new BadRequestException(`Invalid ${fieldName}`);
    }

    if (value instanceof Types.ObjectId) {
      return value;
    }

    const valueString = value.toString();
    if (!Types.ObjectId.isValid(valueString)) {
      throw new BadRequestException(`Invalid ${fieldName}`);
    }

    return new Types.ObjectId(valueString);
  }

  async validateOrgRestaurant(
    restaurantId: string | Types.ObjectId,
    organizationId: string | Types.ObjectId,
  ) {
    const restaurantObjectId = this.toObjectId(restaurantId, 'restaurantId');
    const organizationObjectId = this.toObjectId(
      organizationId,
      'organizationId',
    );
    const restaurant = await this.restaurantModel
      .findById(restaurantObjectId)
      .select('organizationId');
    const restaurantOrgId =
      (restaurant?.organizationId as any)?._id?.toString?.() ??
      restaurant?.organizationId?.toString?.() ??
      (restaurant?.organizationId ? String(restaurant.organizationId) : undefined);

    if (
      !restaurant ||
      !restaurantOrgId ||
      restaurantOrgId !== organizationObjectId.toString()
    ) {
      throw new ForbiddenException(
        'Restaurant does not belong to your organization',
      );
    }
  }

  private async generateOrderNumber(
    restaurantId: string | Types.ObjectId,
  ): Promise<string> {
    const restaurantObjectId =
      restaurantId instanceof Types.ObjectId
        ? restaurantId
        : new Types.ObjectId(restaurantId);
    const restaurantIdString = restaurantObjectId.toString();
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0,
    );
    const endOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999,
    );

    const latestOrder = await this.orderModel
      .findOne({
        restaurantId: restaurantObjectId,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      })
      .sort({ createdAt: -1 })
      .select('orderNumber')
      .lean();

    let nextSequence = 1;
    const lastSequence = latestOrder?.orderNumber?.match(/(\d{5})$/)?.[1];
    if (lastSequence) {
      nextSequence = Number(lastSequence) + 1;
    }

    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate(),
    ).padStart(2, '0')}`;
    const restaurantPart = restaurantIdString.slice(-4).toUpperCase();
    const sequencePart = String(nextSequence).padStart(5, '0');

    return `ORD-${datePart}-${restaurantPart}-${sequencePart}`;
  }

  private async getActiveSubscriptionForRestaurant(restaurant: any) {
    if (!restaurant?.organizationId) return null;

    const organization = await this.organizationModel
      .findById(restaurant.organizationId)
      .select('subscriptionPlan subscriptionExpiry')
      .lean();
    if (!organization?.subscriptionPlan) return null;

    if (
      organization.subscriptionExpiry &&
      new Date(organization.subscriptionExpiry) < new Date()
    ) {
      return null;
    }

    return this.subscriptionModel
      .findById(organization.subscriptionPlan)
      .select('isPaymentGatewayAllocated showOnlyMenuItems')
      .lean();
  }

  private async isPaymentGatewayAllocatedForRestaurant(restaurant: any) {
    const subscription =
      await this.getActiveSubscriptionForRestaurant(restaurant);
    return Boolean(subscription?.isPaymentGatewayAllocated);
  }

  private async assertCustomerOrderingAllowed(restaurant: any) {
    const subscription =
      await this.getActiveSubscriptionForRestaurant(restaurant);
    if (subscription?.showOnlyMenuItems) {
      throw new BadRequestException(
        'Cart and order creation are disabled for this restaurant subscription plan',
      );
    }
  }

  async create(dto: CreateOrderDto) {
    if (!Types.ObjectId.isValid(dto.restaurantId)) {
      throw new BadRequestException('Invalid restaurantId');
    }

    const tableId = typeof dto.tableId === 'string' ? dto.tableId.trim() : '';
    if (tableId && !Types.ObjectId.isValid(tableId)) {
      throw new BadRequestException('Invalid tableId');
    }

    for (const item of dto.items || []) {
      if (!Types.ObjectId.isValid(item.menuItemId)) {
        throw new BadRequestException('Invalid menuItemId');
      }
    }

    const restaurant = await this.restaurantModel.findById(dto.restaurantId);
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    const pricedItems = await this.couponsService.priceOrderItems(
      dto.restaurantId,
      dto.items || [],
    );
    const isPaymentGatewayAllocated =
      await this.isPaymentGatewayAllocatedForRestaurant(restaurant);

    const totals = this.computeTotalsForItems(restaurant, pricedItems);
    const {
      subtotalAmount,
      taxAmount,
      taxRate,
      taxType,
      cgstRate,
      sgstRate,
      cgstAmount,
      sgstAmount,
      vatAmount,
      vatRate,
      vatType,
      vatBreakdown,
      gstBreakdown,
      gstBase,
      vatBase,
    } = totals;
    const foodBase = gstBase;
    const liquorBase = vatBase;
    const orderSubtotal = roundTo3(
      pricedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    );
    const preDiscountTotal = roundTo3(subtotalAmount + taxAmount);
    const coupon = dto.couponCode
      ? await this.couponsService.validateCoupon(
          dto.restaurantId,
          dto.couponCode,
          orderSubtotal,
        )
      : null;
    const couponDiscount = roundTo3(coupon?.discountAmount || 0);

    const rawManualType = dto.manualDiscountType || dto.manual_discount_type;
    const rawManualValue = dto.manualDiscountValue ?? dto.manual_discount_value;
    const rawManualReason = dto.manualDiscountReason ?? dto.manual_discount_reason;

    const manualDiscountInfo = this.calculateManualDiscount(
      rawManualType,
      rawManualValue,
      rawManualReason,
      orderSubtotal,
      couponDiscount,
    );

    const discountAmount = roundTo3(
      couponDiscount + manualDiscountInfo.manualDiscountAmount,
    );
    const totalAmount = Math.max(
      0,
      roundTo3(preDiscountTotal - discountAmount),
    );

    const orderType = dto.orderType
      ? dto.orderType
      : tableId
        ? 'dine_in'
        : 'takeaway';
    const paymentMethod = (
      dto.paymentMethod
        ? String(dto.paymentMethod).toUpperCase()
        : PaymentMethod.CASH
    ) as PaymentMethod;
    const paymentStatus = (
      dto.paymentStatus
        ? String(dto.paymentStatus).toLowerCase()
        : PaymentStatus.PENDING
    ) as PaymentStatus;

    const restaurantObjectId = new Types.ObjectId(dto.restaurantId);
    const tableObjectId = tableId ? new Types.ObjectId(tableId) : null;
    if (tableObjectId) {
      const table = await this.tableModel
        .findById(tableObjectId)
        .select('restaurantId isActive')
        .lean();
      if (!table || !table.isActive) {
        throw new BadRequestException('Invalid tableId');
      }
      if (table.restaurantId?.toString() !== restaurantObjectId.toString()) {
        throw new BadRequestException(
          'Selected table does not belong to this restaurant',
        );
      }

      const existingActiveOrder = await this.orderModel
        .findOne({
          tableId: tableObjectId,
          status: { $ne: OrderStatus.CANCELLED },
          $nor: [
            {
              status: OrderStatus.COMPLETED,
              paymentStatus: PaymentStatus.PAID,
            },
          ],
        })
        .select('orderNumber status paymentStatus')
        .lean();

      if (existingActiveOrder) {
        throw new BadRequestException(
          'This table is currently engaged. Complete payment or cancel the active order before placing a new order.',
        );
      }
    }

    const orderNumber = await this.generateOrderNumber(restaurantObjectId);

    const { tableId: _tableId, ...orderDto } = dto;

    const normalizedOrderInstructions = (
      dto.order_instructions ||
      dto.orderInstructions ||
      dto.orderNotes ||
      ''
    ).trim();

    let order: OrderDocument;
    try {
      order = await this.orderModel.create({
        ...orderDto,
        order_instructions: normalizedOrderInstructions,
        orderInstructions: normalizedOrderInstructions,
        orderNotes: normalizedOrderInstructions,
        restaurantId: restaurantObjectId,
        tableId: tableObjectId,
        items: pricedItems.map((i) => ({
          ...i,
          menuItemId: new Types.ObjectId(i.menuItemId),
          status: OrderItemStatus.ACTIVE,
          cancelledQuantity: 0,
          cancelReason: '',
        })),
        orderNumber,
        orderType,
        gstBase,
        vatBase,
        vatBreakdown,
        gstBreakdown,
        paymentMethod,
        paymentStatus,
        subtotalAmount,
        taxAmount,
        taxRate,
        taxType,
        cgstRate,
        sgstRate,
        cgstAmount,
        sgstAmount,
        vatAmount,
        vatRate,
        vatType,
        foodSubtotal: foodBase,
        liquorSubtotal: liquorBase,
        couponId: coupon?.coupon._id,
        couponCode: coupon?.coupon.code,
        discountAmount,
        manualDiscountType: manualDiscountInfo.manualDiscountType,
        manualDiscountValue: manualDiscountInfo.manualDiscountValue,
        manualDiscountAmount: manualDiscountInfo.manualDiscountAmount,
        manualDiscountReason: manualDiscountInfo.manualDiscountReason,
        manual_discount_type: manualDiscountInfo.manualDiscountType,
        manual_discount_value: manualDiscountInfo.manualDiscountValue,
        manual_discount_amount: manualDiscountInfo.manualDiscountAmount,
        manual_discount_reason: manualDiscountInfo.manualDiscountReason,
        totalAmount,
        status: OrderStatus.PENDING,
        isPaymentGatewayAllocated,
      });
    } catch (err: any) {
      if (err?.code !== 11000 || !err?.keyPattern?.orderNumber) {
        throw err;
      }

      order = await this.orderModel.create({
        ...orderDto,
        order_instructions: normalizedOrderInstructions,
        orderInstructions: normalizedOrderInstructions,
        orderNotes: normalizedOrderInstructions,
        restaurantId: restaurantObjectId,
        tableId: tableObjectId,
        items: pricedItems.map((i) => ({
          ...i,
          menuItemId: new Types.ObjectId(i.menuItemId),
          status: OrderItemStatus.ACTIVE,
          cancelledQuantity: 0,
          cancelReason: '',
        })),
        orderNumber: await this.generateOrderNumber(restaurantObjectId),
        orderType,
        gstBase,
        vatBase,
        vatBreakdown,
        gstBreakdown,
        paymentMethod,
        paymentStatus,
        subtotalAmount,
        taxAmount,
        taxRate,
        taxType,
        cgstRate,
        sgstRate,
        cgstAmount,
        sgstAmount,
        vatAmount,
        vatRate,
        vatType,
        foodSubtotal: foodBase,
        liquorSubtotal: liquorBase,
        couponId: coupon?.coupon._id,
        couponCode: coupon?.coupon.code,
        discountAmount,
        manualDiscountType: manualDiscountInfo.manualDiscountType,
        manualDiscountValue: manualDiscountInfo.manualDiscountValue,
        manualDiscountAmount: manualDiscountInfo.manualDiscountAmount,
        manualDiscountReason: manualDiscountInfo.manualDiscountReason,
        manual_discount_type: manualDiscountInfo.manualDiscountType,
        manual_discount_value: manualDiscountInfo.manualDiscountValue,
        manual_discount_amount: manualDiscountInfo.manualDiscountAmount,
        manual_discount_reason: manualDiscountInfo.manualDiscountReason,
        totalAmount,
        status: OrderStatus.PENDING,
        isPaymentGatewayAllocated,
      });
    }

    if (coupon) {
      try {
        await this.couponsService.recordUsage(
          coupon.coupon._id,
          order._id,
          couponDiscount,
        );
      } catch (error) {
        await this.orderModel.findByIdAndDelete(order._id);
        throw error;
      }
    }

    this.eventEmitter.emit(
      OrderEvent.CREATED,
      new OrderCreatedEvent(
        order._id.toString(),
        restaurantObjectId.toString(),
        restaurant.organizationId,
        order.orderNumber,
        order.totalAmount,
      ),
    );

    if (order.paymentStatus === PaymentStatus.PAID) {
      this.eventEmitter.emit(
        OrderEvent.PAYMENT_STATUS_CHANGED,
        new OrderPaymentStatusChangedEvent(
          order._id.toString(),
          restaurantObjectId.toString(),
          PaymentStatus.PENDING,
          PaymentStatus.PAID,
          restaurant.organizationId,
          order.totalAmount,
        ),
      );
    }

    return order;
  }

  async createForCustomerApp(dto: CreateOrderDto) {
    if (Types.ObjectId.isValid(dto.restaurantId)) {
      const restaurant = await this.restaurantModel
        .findById(dto.restaurantId)
        .select('organizationId');
      if (restaurant) {
        await this.assertCustomerOrderingAllowed(restaurant);
      }
    }

    const order = await this.create({
      ...dto,
      paymentStatus: PaymentStatus.PENDING,
    });

    if (
      order.tableId ||
      !order?.isPaymentGatewayAllocated ||
      order.paymentMethod !== PaymentMethod.ONLINE
    ) {
      return {
        order,
        paymentRequired: false,
      };
    }

    const payment = await this.paymentsService.createOrderForOrder(order);
    const refreshedOrder = await this.orderModel.findById(order._id);

    return {
      order: refreshedOrder || order,
      paymentRequired: true,
      payment,
    };
  }

  async rollbackFailedCustomerOrder(orderId: string, razorpayOrderId: string) {
    const order = await this.orderModel.findById(orderId);
    if (!order) {
      return { message: 'Order already removed' };
    }

    if (!order.isPaymentGatewayAllocated) {
      throw new BadRequestException('Rollback is only allowed for paid orders');
    }
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException(
        'Cannot rollback an order with successful payment',
      );
    }
    if (order.razorpayOrderId !== razorpayOrderId) {
      throw new BadRequestException('Invalid rollback request');
    }

    await this.paymentModel.deleteMany({ orderId: order._id });
    await this.couponsService.revertUsage(order._id);
    await this.orderModel.findByIdAndDelete(orderId);

    return { message: 'Failed payment order removed successfully' };
  }

  async updateCustomerTableOrderItems(id: string, items: OrderItemDto[]) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid orderId');
    }
    if (!items?.length) {
      throw new BadRequestException('Order must contain at least one item');
    }

    for (const item of items) {
      if (!Types.ObjectId.isValid(item.menuItemId)) {
        throw new BadRequestException('Invalid menuItemId');
      }
      if (Number(item.quantity) <= 0) {
        throw new BadRequestException('Item quantity must be greater than 0');
      }
    }

    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('Order not found');
    if (!order.tableId) {
      throw new BadRequestException('Only table orders can be updated');
    }
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Paid orders cannot be updated');
    }
    if ([OrderStatus.CANCELLED, OrderStatus.COMPLETED].includes(order.status)) {
      throw new BadRequestException(
        `Order cannot be updated when status is '${order.status}'`,
      );
    }

    const restaurant = await this.restaurantModel.findById(order.restaurantId);
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    await this.assertCustomerOrderingAllowed(restaurant);

    const pricedItems = await this.couponsService.priceOrderItems(
      order.restaurantId.toString(),
      items,
    );
    const normalizedItems = pricedItems.map((item) => ({
      menuItemId: new Types.ObjectId(item.menuItemId),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      itemType: item.itemType || 'food',
      gstRate: Number(item.gstRate) || 0,
      vatRate: Number(item.vatRate) || 0,
      status: OrderItemStatus.ACTIVE,
      cancelledQuantity: 0,
      cancelReason: '',
      spiceLevel: item.spiceLevel
        ? {
            name: item.spiceLevel.name,
            emoji: item.spiceLevel.emoji || '',
            priceDelta: Number(item.spiceLevel.priceDelta) || 0,
          }
        : undefined,
      addOns: (item.addOns || []).map((addOn) => ({
        name: addOn.name,
        emoji: addOn.emoji || '',
        priceDelta: Number(addOn.priceDelta) || 0,
      })),
      specialInstructions: item.specialInstructions || '',
    }));
    const totals = this.computeTotalsForItems(restaurant, normalizedItems);

    order.items = normalizedItems as any;
    (order as any).subtotalAmount = totals.subtotalAmount;
    (order as any).taxAmount = totals.taxAmount;
    (order as any).taxRate = totals.taxRate;
    (order as any).taxType = totals.taxType;
    (order as any).cgstRate = totals.cgstRate;
    (order as any).sgstRate = totals.sgstRate;
    (order as any).cgstAmount = totals.cgstAmount;
    (order as any).sgstAmount = totals.sgstAmount;
    (order as any).vatAmount = totals.vatAmount;
    (order as any).vatRate = totals.vatRate;
    (order as any).vatType = totals.vatType;
    (order as any).foodSubtotal = totals.foodSubtotal;
    (order as any).liquorSubtotal = totals.liquorSubtotal;
    (order as any).gstBase = totals.gstBase;
    (order as any).vatBase = totals.vatBase;
    (order as any).vatBreakdown = totals.vatBreakdown;
    (order as any).gstBreakdown = totals.gstBreakdown;
    (order as any).totalAmount = totals.totalAmount;
    if (order.razorpayOrderId) {
      await this.paymentModel.deleteMany({ orderId: order._id });
      order.razorpayOrderId = '';
      order.razorpayPaymentId = '';
      order.paymentId = '';
      order.paymentStatus = PaymentStatus.PENDING;
    }

    if (order.paymentMethod && typeof order.paymentMethod === 'string') {
      order.paymentMethod = (order.paymentMethod as string).toUpperCase() as PaymentMethod;
    }
    if (order.paymentStatus && typeof order.paymentStatus === 'string') {
      order.paymentStatus = (order.paymentStatus as string).toLowerCase() as PaymentStatus;
    }

    await order.save();
    return this.getStatus(id);
  }

  async updateOrderItems(
    id: string,
    dto: UpdateOrderItemsDto,
    role: string,
    organizationId?: string,
    userRestaurantId?: string,
  ) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid orderId');
    }
    if (!dto.items?.length) {
      throw new BadRequestException('Order must contain at least one item');
    }

    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('Order not found');

    if (role === Role.ORG_ADMIN) {
      if (!organizationId) throw new ForbiddenException('Organization not assigned');
      await this.validateOrgRestaurant(order.restaurantId, organizationId);
    } else if (role !== Role.SUPER_ADMIN) {
      if (
        !userRestaurantId ||
        order.restaurantId.toString() !== userRestaurantId.toString()
      ) {
        throw new ForbiddenException('Restaurant access denied');
      }
    }

    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Paid orders cannot be updated');
    }
    if ([OrderStatus.CANCELLED, OrderStatus.COMPLETED].includes(order.status)) {
      throw new BadRequestException(
        `Order cannot be updated when status is '${order.status}'`,
      );
    }
    if (order.items.some((item: any) => Number(item.cancelledQuantity || 0) > 0)) {
      throw new BadRequestException(
        'Orders with cancelled items cannot be updated',
      );
    }

    const restaurantId = order.restaurantId.toString();
    const restaurant = await this.restaurantModel.findById(order.restaurantId);
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const pricedItems = await this.couponsService.priceOrderItems(
      restaurantId,
      dto.items,
    );
    const totals = this.computeTotalsForItems(restaurant, pricedItems);
    const orderSubtotal = pricedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const couponCode = dto.couponCode?.trim();
    const coupon = couponCode
      ? await this.couponsService.validateCoupon(
          restaurantId,
          couponCode,
          orderSubtotal,
          order._id,
        )
      : null;
    const couponDiscount = roundTo3(coupon?.discountAmount || 0);

    await this.couponsService.replaceUsage(
      order._id,
      coupon?.coupon._id || null,
      couponDiscount,
    );

    const hasManualTypeInDto =
      dto.manualDiscountType !== undefined || dto.manual_discount_type !== undefined;
    const rawManualType = hasManualTypeInDto
      ? dto.manualDiscountType || dto.manual_discount_type
      : (order as any).manualDiscountType || (order as any).manual_discount_type;
    const rawManualValue = hasManualTypeInDto
      ? (dto.manualDiscountValue ?? dto.manual_discount_value)
      : ((order as any).manualDiscountValue ?? (order as any).manual_discount_value);
    const rawManualReason = hasManualTypeInDto
      ? (dto.manualDiscountReason ?? dto.manual_discount_reason)
      : ((order as any).manualDiscountReason ?? (order as any).manual_discount_reason);

    const manualDiscountInfo = this.calculateManualDiscount(
      rawManualType,
      rawManualValue,
      rawManualReason,
      orderSubtotal,
      couponDiscount,
    );

    const totalDiscountAmount = roundTo3(
      couponDiscount + manualDiscountInfo.manualDiscountAmount,
    );

    order.items = pricedItems.map((item) => ({
      ...item,
      menuItemId: new Types.ObjectId(item.menuItemId),
      status: OrderItemStatus.ACTIVE,
      cancelledQuantity: 0,
      cancelReason: '',
    })) as any;
    (order as any).subtotalAmount = totals.subtotalAmount;
    (order as any).taxAmount = totals.taxAmount;
    (order as any).taxRate = totals.taxRate;
    (order as any).taxType = totals.taxType;
    (order as any).cgstRate = totals.cgstRate;
    (order as any).sgstRate = totals.sgstRate;
    (order as any).cgstAmount = totals.cgstAmount;
    (order as any).sgstAmount = totals.sgstAmount;
    (order as any).vatAmount = totals.vatAmount;
    (order as any).vatRate = totals.vatRate;
    (order as any).vatType = totals.vatType;
    (order as any).foodSubtotal = totals.foodSubtotal;
    (order as any).liquorSubtotal = totals.liquorSubtotal;
    (order as any).gstBase = totals.gstBase;
    (order as any).vatBase = totals.vatBase;
    (order as any).vatBreakdown = totals.vatBreakdown;
    (order as any).gstBreakdown = totals.gstBreakdown;
    (order as any).couponId = coupon?.coupon._id;
    (order as any).couponCode = coupon?.coupon.code || '';
    (order as any).manualDiscountType = manualDiscountInfo.manualDiscountType;
    (order as any).manualDiscountValue = manualDiscountInfo.manualDiscountValue;
    (order as any).manualDiscountAmount = manualDiscountInfo.manualDiscountAmount;
    (order as any).manualDiscountReason = manualDiscountInfo.manualDiscountReason;
    (order as any).manual_discount_type = manualDiscountInfo.manualDiscountType;
    (order as any).manual_discount_value = manualDiscountInfo.manualDiscountValue;
    (order as any).manual_discount_amount = manualDiscountInfo.manualDiscountAmount;
    (order as any).manual_discount_reason = manualDiscountInfo.manualDiscountReason;
    (order as any).discountAmount = totalDiscountAmount;
    (order as any).totalAmount = Math.max(
      0,
      roundTo3(totals.totalAmount - totalDiscountAmount),
    );
    if (order.razorpayOrderId) {
      await this.paymentModel.deleteMany({ orderId: order._id });
      order.razorpayOrderId = '';
      order.razorpayPaymentId = '';
      order.paymentId = '';
      order.paymentStatus = PaymentStatus.PENDING;
    }

    if (order.paymentMethod && typeof order.paymentMethod === 'string') {
      order.paymentMethod = (order.paymentMethod as string).toUpperCase() as PaymentMethod;
    }
    if (order.paymentStatus && typeof order.paymentStatus === 'string') {
      order.paymentStatus = (order.paymentStatus as string).toLowerCase() as PaymentStatus;
    }

    await order.save();
    this.eventEmitter.emit(
      OrderEvent.UPDATED,
      new OrderUpdatedEvent(
        order._id.toString(),
        order.restaurantId?.toString(),
        { action: 'items_updated' },
      ),
    );
    return this.findOne(id);
  }

  private calculateManualDiscount(
    rawType: any,
    rawValue: any,
    rawReason: any,
    orderSubtotal: number,
    couponDiscount: number = 0,
  ): {
    manualDiscountType: ManualDiscountType | null;
    manualDiscountValue: number;
    manualDiscountAmount: number;
    manualDiscountReason: string;
  } {
    if (!rawType) {
      return {
        manualDiscountType: null,
        manualDiscountValue: 0,
        manualDiscountAmount: 0,
        manualDiscountReason: '',
      };
    }

    const typeStr = String(rawType).toUpperCase().trim();
    if (
      typeStr !== ManualDiscountType.PERCENTAGE &&
      typeStr !== ManualDiscountType.FIXED
    ) {
      return {
        manualDiscountType: null,
        manualDiscountValue: 0,
        manualDiscountAmount: 0,
        manualDiscountReason: '',
      };
    }

    const type = typeStr as ManualDiscountType;
    const value = roundTo3(Math.max(0, Number(rawValue) || 0));
    const reason = typeof rawReason === 'string' ? rawReason.trim() : '';

    if (type === ManualDiscountType.PERCENTAGE && value > 100) {
      throw new BadRequestException(
        'Manual discount percentage cannot exceed 100%',
      );
    }
    if (type === ManualDiscountType.FIXED && value > orderSubtotal) {
      throw new BadRequestException(
        'Manual discount fixed amount cannot exceed order subtotal',
      );
    }

    let rawCalculatedAmount = 0;
    if (type === ManualDiscountType.PERCENTAGE) {
      rawCalculatedAmount = roundTo3((orderSubtotal * value) / 100);
    } else {
      rawCalculatedAmount = roundTo3(Math.min(value, orderSubtotal));
    }

    // Cap manual discount against remaining subtotal after coupon discount
    const remainingSubtotal = Math.max(
      0,
      roundTo3(orderSubtotal - couponDiscount),
    );
    const manualDiscountAmount = roundTo3(
      Math.min(rawCalculatedAmount, remainingSubtotal),
    );

    return {
      manualDiscountType: type,
      manualDiscountValue: value,
      manualDiscountAmount,
      manualDiscountReason: reason,
    };
  }

  private computeTotalsForItems(
    restaurant: any,
    items: Array<{
      menuItemId?: { toString(): string };
      name?: string;
      price: number;
      quantity: number;
      itemType?: string;
      gstRate?: number;
      vatRate?: number;
    }>,
  ) {
    const breakdown = computeTaxBreakdown(
      {
        taxEnabled: restaurant?.taxEnabled,
        taxRate: restaurant?.taxRate,
        taxType: restaurant?.taxType,
        vatEnabled: restaurant?.vatEnabled,
        vatRate: restaurant?.vatRate,
        vatType: restaurant?.vatType,
      },
      items.map((i) => {
        const rates = this.resolveItemTaxRates(i, {
          taxRate: restaurant?.taxRate,
          vatRate: restaurant?.vatRate,
        });
        return {
          menuItemId: i.menuItemId?.toString(),
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          gstRate: rates.gstRate,
          vatRate: rates.vatRate,
        };
      }),
    );

    return {
      ...breakdown,
      foodSubtotal: breakdown.gstBase,
      liquorSubtotal: breakdown.vatBase,
    };
  }

  /**
   * Items saved before per-item rates existed have no gstRate/vatRate. For those, fall back to
   * the order's restaurant rates by item type so historical totals keep their original tax.
   */
  private resolveItemTaxRates(
    item: { itemType?: string; gstRate?: number; vatRate?: number },
    fallback: { taxRate?: number; vatRate?: number },
  ) {
    const hasGst = item.gstRate != null && Number(item.gstRate) >= 0;
    const hasVat = item.vatRate != null && Number(item.vatRate) >= 0;

    if (hasGst || hasVat) {
      return {
        gstRate: hasGst ? Number(item.gstRate) : Number(fallback.taxRate) || 0,
        vatRate: hasVat ? Number(item.vatRate) : Number(fallback.vatRate) || 0,
      };
    }
    if (item.itemType === 'liquor') {
      return { gstRate: 0, vatRate: Number(fallback.vatRate) || 0 };
    }
    return {
      gstRate: Number(fallback.taxRate) || 0,
      vatRate: Number(fallback.vatRate) || 0,
    };
  }

  async cancelOrderItem(id: string, dto: CancelOrderItemDto, userId: string) {
    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('Order not found');

    // Items can only be cancelled until the order is ready
    if (![OrderStatus.PENDING, OrderStatus.CONFIRMED].includes(order.status)) {
      throw new BadRequestException(
        `Item cancellation is not allowed when order is '${order.status}'`,
      );
    }

    const idx = dto.itemIndex;
    if (idx < 0 || idx >= (order.items || []).length) {
      throw new BadRequestException('Invalid itemIndex');
    }

    const item: any = order.items[idx];
    const totalQty = Number(item.quantity || 0);
    const cancelledQty = Number(item.cancelledQuantity || 0);
    const remainingQty = totalQty - cancelledQty;

    if (remainingQty <= 0) {
      throw new BadRequestException('Item already fully cancelled');
    }

    if (dto.cancelQuantity > remainingQty) {
      throw new BadRequestException(
        `Cancel quantity cannot exceed remaining quantity (${remainingQty})`,
      );
    }

    item.cancelledQuantity = cancelledQty + dto.cancelQuantity;
    item.cancelReason = dto.reason;
    item.cancelledBy = new Types.ObjectId(userId);
    item.cancelledAt = new Date();
    item.status =
      item.cancelledQuantity >= totalQty
        ? OrderItemStatus.CANCELLED
        : OrderItemStatus.ACTIVE;

    // Recalculate totals based on ACTIVE remaining quantities
    const restaurant = await this.restaurantModel.findById(order.restaurantId);
    const effectiveItems = (order.items || [])
      .map((it: any) => {
        const qty = Number(it.quantity || 0);
        const cQty = Number(it.cancelledQuantity || 0);
        const effQty = Math.max(0, qty - cQty);
        return { ...it.toObject?.(), price: it.price, quantity: effQty };
      })
      .filter((it: any) => Number(it.quantity) > 0);

    const totals = this.computeTotalsForItems(restaurant, effectiveItems);
    (order as any).subtotalAmount = totals.subtotalAmount;
    (order as any).taxAmount = totals.taxAmount;
    (order as any).taxRate = totals.taxRate;
    (order as any).taxType = totals.taxType;
    (order as any).cgstRate = totals.cgstRate;
    (order as any).sgstRate = totals.sgstRate;
    (order as any).cgstAmount = totals.cgstAmount;
    (order as any).sgstAmount = totals.sgstAmount;
    (order as any).vatAmount = totals.vatAmount;
    (order as any).vatRate = totals.vatRate;
    (order as any).vatType = totals.vatType;
    (order as any).foodSubtotal = totals.foodSubtotal;
    (order as any).liquorSubtotal = totals.liquorSubtotal;
    (order as any).gstBase = totals.gstBase;
    (order as any).vatBase = totals.vatBase;
    (order as any).vatBreakdown = totals.vatBreakdown;
    (order as any).gstBreakdown = totals.gstBreakdown;
    const effectiveOrderSubtotal = roundTo3(totals.foodSubtotal + totals.liquorSubtotal);
    const existingManualType = (order as any).manualDiscountType || (order as any).manual_discount_type;
    const existingManualVal = (order as any).manualDiscountValue ?? (order as any).manual_discount_value ?? 0;
    const existingManualReason = (order as any).manualDiscountReason || (order as any).manual_discount_reason || '';
    const existingManualAmt = Number((order as any).manualDiscountAmount || (order as any).manual_discount_amount || 0);
    const couponDiscount = Math.max(0, roundTo3((order.discountAmount || 0) - existingManualAmt));

    let totalDiscountAmount = roundTo3(order.discountAmount || 0);
    if (existingManualType) {
      const manualDiscountInfo = this.calculateManualDiscount(
        existingManualType,
        existingManualVal,
        existingManualReason,
        effectiveOrderSubtotal,
        couponDiscount,
      );
      (order as any).manualDiscountAmount = manualDiscountInfo.manualDiscountAmount;
      (order as any).manual_discount_amount = manualDiscountInfo.manualDiscountAmount;
      totalDiscountAmount = roundTo3(couponDiscount + manualDiscountInfo.manualDiscountAmount);
    } else {
      totalDiscountAmount = Math.min(totalDiscountAmount, effectiveOrderSubtotal);
    }
    (order as any).discountAmount = totalDiscountAmount;
    (order as any).totalAmount = Math.max(0, roundTo3(totals.totalAmount - totalDiscountAmount));

    // If all items fully cancelled, auto-cancel order
    const allCancelled = (order.items || []).every((it: any) => {
      const qty = Number(it.quantity || 0);
      const cQty = Number(it.cancelledQuantity || 0);
      return qty > 0 && cQty >= qty;
    });
    const previousStatus = order.status;
    if (allCancelled) {
      order.status = OrderStatus.CANCELLED;
    }

    if (order.paymentMethod && typeof order.paymentMethod === 'string') {
      order.paymentMethod = (order.paymentMethod as string).toUpperCase() as PaymentMethod;
    }
    if (order.paymentStatus && typeof order.paymentStatus === 'string') {
      order.paymentStatus = (order.paymentStatus as string).toLowerCase() as PaymentStatus;
    }

    await order.save();

    this.eventEmitter.emit(
      OrderEvent.UPDATED,
      new OrderUpdatedEvent(
        order._id.toString(),
        order.restaurantId?.toString(),
        { action: 'item_cancelled' },
      ),
    );

    if (previousStatus !== order.status) {
      this.eventEmitter.emit(
        OrderEvent.STATUS_CHANGED,
        new OrderStatusChangedEvent(
          order._id.toString(),
          order.restaurantId?.toString(),
          previousStatus,
          order.status,
          restaurant?.organizationId,
          order.totalAmount,
        ),
      );
    }

    return order;
  }

  async findAll(
    restaurantId?: string,
    status?: OrderStatus,
    query?: PaginationQueryDto,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder = 'desc',
    } = query || {};
    const filter: any = {};
    if (restaurantId) {
      if (!Types.ObjectId.isValid(restaurantId)) {
        throw new BadRequestException('Invalid restaurantId');
      }
      filter.restaurantId = new Types.ObjectId(restaurantId);
    }
    if (query?.tableId) {
      if (!Types.ObjectId.isValid(query.tableId)) {
        throw new BadRequestException('Invalid tableId');
      }
      filter.tableId = new Types.ObjectId(query.tableId);
    }
    if (status) filter.status = status;

    const range = getDateRangeFromQuery(query);
    if (range) {
      filter.createdAt = { $gte: range.from, $lte: range.to };
    }

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerPhone: { $regex: search, $options: 'i' } },
      ];
    }

    const sort: any = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }

    const skip = (page - 1) * limit;
    const [data, total, summaryResult] = await Promise.all([
      this.orderModel
        .find(filter)
        .populate(this.orderRelationPopulate)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.orderModel.countDocuments(filter).exec(),
      this.orderModel.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalAmount: { $sum: { $ifNull: ['$totalAmount', 0] } },
          },
        },
      ]),
    ]);
    const summary = summaryResult[0] || { totalOrders: 0, totalAmount: 0 };

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      summary: {
        totalOrders: summary.totalOrders || 0,
        totalAmount: summary.totalAmount || 0,
      },
    };
  }

  async findAllByOrganization(
    organizationId: string,
    status?: OrderStatus,
    query?: PaginationQueryDto,
  ) {
    const orgRestaurants = await this.restaurantModel
      .find({ organizationId })
      .select('_id')
      .exec();
    const restaurantIds = orgRestaurants.map((r) => r._id);

    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder = 'desc',
    } = query || {};
    const filter: any = { restaurantId: { $in: restaurantIds } };
    if (query?.tableId) {
      if (!Types.ObjectId.isValid(query.tableId)) {
        throw new BadRequestException('Invalid tableId');
      }
      filter.tableId = new Types.ObjectId(query.tableId);
    }
    if (status) filter.status = status;

    const range = getDateRangeFromQuery(query);
    if (range) {
      filter.createdAt = { $gte: range.from, $lte: range.to };
    }

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerPhone: { $regex: search, $options: 'i' } },
      ];
    }

    const sort: any = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }

    const skip = (page - 1) * limit;
    const [data, total, summaryResult] = await Promise.all([
      this.orderModel
        .find(filter)
        .populate(this.orderRelationPopulate)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.orderModel.countDocuments(filter).exec(),
      this.orderModel.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalAmount: { $sum: { $ifNull: ['$totalAmount', 0] } },
          },
        },
      ]),
    ]);
    const summary = summaryResult[0] || { totalOrders: 0, totalAmount: 0 };

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      summary: {
        totalOrders: summary.totalOrders || 0,
        totalAmount: summary.totalAmount || 0,
      },
    };
  }

  async findOne(id: string) {
    const order = await this.orderModel
      .findById(id)
      .populate(this.orderRelationPopulate);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async getInvoice(id: string) {
    const order = await this.orderModel
      .findById(id)
      .populate(this.orderRelationPopulate);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async getStatus(id: string) {
    const order = await this.orderModel
      .findById(id)
      .select(
        'orderNumber status paymentStatus paymentMethod items totalAmount subtotalAmount taxAmount taxRate taxType cgstRate sgstRate cgstAmount sgstAmount vatAmount vatRate vatType foodSubtotal liquorSubtotal gstBase vatBase vatBreakdown gstBreakdown lineTaxes taxSnapshotAt orderType restaurantId tableId customerName customerPhone isPaymentGatewayAllocated couponId couponCode discountAmount manualDiscountType manualDiscountValue manualDiscountAmount manualDiscountReason manual_discount_type manual_discount_value manual_discount_amount manual_discount_reason createdAt',
      )
      .populate(this.orderRelationPopulate);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const existing = await this.orderModel
      .findById(id)
      .select(
        'status restaurantId items taxRate taxType vatRate vatType taxSnapshotAt',
      );
    if (!existing) throw new NotFoundException('Order not found');

    const previousStatus = existing.status;
    if (previousStatus !== dto.status) {
      if (!canTransitionOrderStatus(previousStatus, dto.status)) {
        throw new BadRequestException(
          `Invalid status transition from '${previousStatus}' to '${dto.status}'`,
        );
      }
    }

    const update: Record<string, unknown> = { status: dto.status };
    if (dto.status === OrderStatus.COMPLETED && !existing.taxSnapshotAt) {
      // Freeze per-line tax using the rates stored on the order, not current restaurant settings.
      const snapshot = computeTaxBreakdown(
        {
          taxEnabled: true,
          taxRate: existing.taxRate,
          taxType: existing.taxType,
          vatEnabled: true,
          vatRate: existing.vatRate,
          vatType: existing.vatType,
        },
        (existing.items || [])
          .map((it: any) => {
            const rates = this.resolveItemTaxRates(it, {
              taxRate: existing.taxRate,
              vatRate: existing.vatRate,
            });
            return {
              menuItemId: it.menuItemId?.toString(),
              name: it.name,
              price: Number(it.price) || 0,
              quantity: Math.max(
                0,
                Number(it.quantity || 0) - Number(it.cancelledQuantity || 0),
              ),
              gstRate: rates.gstRate,
              vatRate: rates.vatRate,
            };
          })
          .filter((it) => it.quantity > 0),
      );
      update.lineTaxes = snapshot.lines;
      update.taxSnapshotAt = new Date();
    }

    const order = await this.orderModel.findByIdAndUpdate(id, update, {
      new: true,
    });
    if (!order) throw new NotFoundException('Order not found');

    if (previousStatus !== dto.status) {
      const restaurant = await this.restaurantModel
        .findById(order.restaurantId)
        .select('organizationId')
        .lean();

      this.eventEmitter.emit(
        OrderEvent.STATUS_CHANGED,
        new OrderStatusChangedEvent(
          order._id.toString(),
          order.restaurantId?.toString(),
          previousStatus,
          dto.status,
          restaurant?.organizationId,
          order.totalAmount,
          order.orderNumber,
        ),
      );
    }

    return order;
  }

  async updatePaymentStatus(id: string, dto: UpdatePaymentStatusDto) {
    const existing = await this.orderModel
      .findById(id)
      .select('paymentStatus restaurantId totalAmount');
    if (!existing) throw new NotFoundException('Order not found');

    const previousStatus = existing.paymentStatus;
    const order = await this.orderModel.findByIdAndUpdate(
      id,
      { paymentStatus: dto.paymentStatus },
      { new: true },
    );
    if (!order) throw new NotFoundException('Order not found');

    if (previousStatus !== dto.paymentStatus) {
      const restaurant = await this.restaurantModel
        .findById(order.restaurantId)
        .select('organizationId')
        .lean();

      this.eventEmitter.emit(
        OrderEvent.PAYMENT_STATUS_CHANGED,
        new OrderPaymentStatusChangedEvent(
          order._id.toString(),
          order.restaurantId?.toString(),
          previousStatus,
          dto.paymentStatus,
          restaurant?.organizationId,
          order.totalAmount,
        ),
      );
    }

    return order;
  }

  async updatePaymentMethod(id: string, dto: UpdatePaymentMethodDto) {
    const paymentMethod = (
      dto.paymentMethod
        ? String(dto.paymentMethod).toUpperCase()
        : PaymentMethod.CASH
    ) as PaymentMethod;
    const order = await this.orderModel.findByIdAndUpdate(
      id,
      { paymentMethod },
      { new: true, runValidators: true },
    );
    if (!order) throw new NotFoundException('Order not found');
    this.eventEmitter.emit(
      OrderEvent.UPDATED,
      new OrderUpdatedEvent(
        order._id.toString(),
        order.restaurantId?.toString(),
        { action: 'payment_method_updated', paymentMethod },
      ),
    );
    return order;
  }

  async findByRestaurant(restaurantId: string) {
    if (!Types.ObjectId.isValid(restaurantId)) {
      throw new BadRequestException('Invalid restaurantId');
    }

    return this.orderModel
      .find({ restaurantId: new Types.ObjectId(restaurantId) })
      .populate(this.orderRelationPopulate)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByPhone(phone: string) {
    return this.orderModel
      .find({ customerPhone: phone })
      .populate(this.orderRelationPopulate)
      .sort({ createdAt: -1 })
      .exec();
  }

  async getStats(
    restaurantId?: string | Types.ObjectId,
    dateQuery?: Pick<PaginationQueryDto, 'datePreset' | 'fromDate' | 'toDate'>,
  ) {
    const match: any = {};
    if (restaurantId) {
      match.restaurantId = this.toObjectId(restaurantId, 'restaurantId');
    }

    const range = getDateRangeFromQuery(dateQuery);
    if (range) {
      match.createdAt = { $gte: range.from, $lte: range.to };
    }

    return this.getStatsWithMatch(match);
  }

  async getStatsByAll(
    dateQuery?: Pick<PaginationQueryDto, 'datePreset' | 'fromDate' | 'toDate'>,
  ) {
    const match: any = {};
    const range = getDateRangeFromQuery(dateQuery);
    if (range) {
      match.createdAt = { $gte: range.from, $lte: range.to };
    }
    return this.getStatsWithMatch(match);
  }

  async getStatsByOrganization(
    organizationId: string | Types.ObjectId,
    dateQuery?: Pick<PaginationQueryDto, 'datePreset' | 'fromDate' | 'toDate'>,
  ) {
    const organizationObjectId = this.toObjectId(
      organizationId,
      'organizationId',
    );

    const orgRestaurants = await this.restaurantModel
      .find({ organizationId: organizationObjectId })
      .select('_id')
      .exec();
    const restaurantIds = orgRestaurants.map((r) => r._id);
    const match: any = { restaurantId: { $in: restaurantIds } };
    const range = getDateRangeFromQuery(dateQuery);
    if (range) {
      match.createdAt = { $gte: range.from, $lte: range.to };
    }
    return this.getStatsWithMatch(match);
  }

  private async getStatsWithMatch(match: any) {
    // Sales, order count, revenue and average order value only include
    // COMPLETED orders; pending, confirmed, ready and cancelled are excluded.
    const completedMatch = { ...match, status: OrderStatus.COMPLETED };

    const [totals] = await this.orderModel.aggregate([
      { $match: completedMatch },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSales: { $sum: '$totalAmount' },
        },
      },
    ]);

    // OrderStatistics is cumulative (not date-scoped), so only the
    // restaurant scope from `match` applies here, not the date range.
    const restaurantScope = match.restaurantId?.$in ?? match.restaurantId;
    const { completedOrderCount, totalOrderAmount } =
      await this.orderStatisticsService.getCompletedTotals(restaurantScope);

    const mostSoldItems = await this.orderModel.aggregate([
      { $match: completedMatch },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          totalQuantity: { $sum: '$items.quantity' },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 },
    ]);

    // Respect an explicit date filter from the caller (fromDate/toDate or a
    // datePreset) if present; otherwise fall back to the default lookback
    // window for each revenue bucket.
    const hasDateFilter = Boolean(match.createdAt);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const revenueDaily = await this.orderModel.aggregate([
      {
        $match: hasDateFilter
          ? completedMatch
          : { ...completedMatch, createdAt: { $gte: thirtyDaysAgo } },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const twelveWeeksAgo = new Date();
    twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84);
    const revenueWeekly = await this.orderModel.aggregate([
      {
        $match: hasDateFilter
          ? completedMatch
          : { ...completedMatch, createdAt: { $gte: twelveWeeksAgo } },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-W%V', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    const revenueMonthly = await this.orderModel.aggregate([
      {
        $match: hasDateFilter
          ? completedMatch
          : { ...completedMatch, createdAt: { $gte: twelveMonthsAgo } },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const revenueYearly = await this.orderModel.aggregate([
      { $match: completedMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const totalOrders = totals?.totalOrders || 0;
    const totalSales = totals?.totalSales || 0;

    return {
      totalOrders,
      totalSales,
      averageOrderValue: completedOrderCount
        ? totalOrderAmount / completedOrderCount
        : 0,
      totalCompletedOrders: completedOrderCount,
      totalCompletedSales: totalOrderAmount,
      mostSoldItems: mostSoldItems.map((item) => ({
        name: item._id,
        quantity: item.totalQuantity,
      })),
      revenueDaily: revenueDaily.map((r) => ({
        label: r._id,
        revenue: r.revenue,
        orders: r.orders,
      })),
      revenueWeekly: revenueWeekly.map((r) => ({
        label: r._id,
        revenue: r.revenue,
        orders: r.orders,
      })),
      revenueMonthly: revenueMonthly.map((r) => ({
        label: r._id,
        revenue: r.revenue,
        orders: r.orders,
      })),
      revenueYearly: revenueYearly.map((r) => ({
        label: r._id,
        revenue: r.revenue,
        orders: r.orders,
      })),
    };
  }

  async remove(
    id: string,
    role: string,
    organizationId?: string,
    userRestaurantId?: string,
  ) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid orderId');
    }

    const order = await this.orderModel.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const allowedRoles: string[] = [
      Role.SUPER_ADMIN,
      Role.ORG_ADMIN,
      Role.RESTAURANT_OWNER,
      Role.CAPTAIN,
      Role.MANAGER,
    ];
    if (!allowedRoles.includes(role)) {
      throw new ForbiddenException(
        'You do not have permission to delete orders',
      );
    }

    const isCancelled =
      order.status === OrderStatus.CANCELLED ||
      (order.status as string) === 'canceled';

    if (!isCancelled) {
      throw new BadRequestException(
        'Only cancelled orders can be permanently deleted',
      );
    }

    if (role === Role.ORG_ADMIN) {
      if (!organizationId) {
        throw new ForbiddenException('Organization not assigned');
      }
      await this.validateOrgRestaurant(order.restaurantId, organizationId);
    } else if (role !== Role.SUPER_ADMIN) {
      if (
        !userRestaurantId ||
        order.restaurantId.toString() !== userRestaurantId.toString()
      ) {
        throw new ForbiddenException('Restaurant access denied');
      }
    }

    // Cascade linked records
    await this.paymentModel.deleteMany({ orderId: order._id });
    await this.couponsService.revertUsage(order._id);

    // Delete the order
    await this.orderModel.findByIdAndDelete(order._id);

    return {
      success: true,
      message: `Order #${order.orderNumber || id} deleted successfully`,
    };
  }
}
