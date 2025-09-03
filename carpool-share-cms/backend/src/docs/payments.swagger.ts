/**
 * @swagger
 * /payments/create-order:
 *   post:
 *     summary: 创建支付订单
 *     description: 为拼车创建支付订单
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - carpoolId
 *               - paymentMethod
 *             properties:
 *               carpoolId:
 *                 type: string
 *                 format: uuid
 *                 description: 拼车ID
 *               paymentMethod:
 *                 type: string
 *                 enum: [alipay, wechat, stripe, paypal]
 *                 description: 支付方式
 *               amount:
 *                 type: number
 *                 format: decimal
 *                 description: 支付金额（如果不提供则使用拼车的价格）
 *     responses:
 *       201:
 *         description: 订单创建成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     orderId:
 *                       type: string
 *                       description: 订单ID
 *                     paymentUrl:
 *                       type: string
 *                       description: 支付页面URL
 *                     qrCode:
 *                       type: string
 *                       description: 支付二维码（适用于微信/支付宝）
 *                     amount:
 *                       type: number
 *                       format: decimal
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                       description: 订单过期时间
 *       400:
 *         description: 请求参数错误
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /payments/callback/{provider}:
 *   post:
 *     summary: 支付回调
 *     description: 第三方支付平台的回调接口
 *     tags: [Payments]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: provider
 *         required: true
 *         schema:
 *           type: string
 *           enum: [alipay, wechat, stripe, paypal]
 *         description: 支付提供商
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: 支付平台回调数据（格式因平台而异）
 *     responses:
 *       200:
 *         description: 回调处理成功
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: success
 *       400:
 *         description: 回调验证失败
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: fail
 *
 * @swagger
 * /payments/verify/{orderId}:
 *   get:
 *     summary: 验证支付状态
 *     description: 查询订单支付状态
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: 订单ID
 *     responses:
 *       200:
 *         description: 查询成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     orderId:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [pending, processing, success, failed, cancelled]
 *                     amount:
 *                       type: number
 *                       format: decimal
 *                     paidAt:
 *                       type: string
 *                       format: date-time
 *                     transactionId:
 *                       type: string
 *                       description: 第三方交易号
 *       404:
 *         description: 订单不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /payments/history:
 *   get:
 *     summary: 获取支付历史
 *     description: 获取当前用户的支付历史记录
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: 页码
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: 每页数量
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, success, failed, cancelled]
 *         description: 支付状态筛选
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Payment'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /payments/refund:
 *   post:
 *     summary: 申请退款
 *     description: 为已支付的订单申请退款
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentId
 *               - reason
 *             properties:
 *               paymentId:
 *                 type: string
 *                 format: uuid
 *                 description: 支付记录ID
 *               reason:
 *                 type: string
 *                 description: 退款原因
 *               amount:
 *                 type: number
 *                 format: decimal
 *                 description: 退款金额（如果不提供则全额退款）
 *     responses:
 *       200:
 *         description: 退款申请成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     refundId:
 *                       type: string
 *                       description: 退款单号
 *                     status:
 *                       type: string
 *                       enum: [pending, processing, success, failed]
 *                     amount:
 *                       type: number
 *                       format: decimal
 *                     message:
 *                       type: string
 *       400:
 *         description: 无法退款
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */