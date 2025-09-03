/**
 * @swagger
 * /statistics/user:
 *   get:
 *     summary: 获取用户统计
 *     description: 获取当前用户的个人统计数据
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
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
 *                   type: object
 *                   properties:
 *                     carpools:
 *                       type: object
 *                       properties:
 *                         created:
 *                           type: integer
 *                           description: 创建的拼车数
 *                         joined:
 *                           type: integer
 *                           description: 参与的拼车数
 *                         active:
 *                           type: integer
 *                           description: 进行中的拼车数
 *                         completed:
 *                           type: integer
 *                           description: 已完成的拼车数
 *                     payments:
 *                       type: object
 *                       properties:
 *                         totalPaid:
 *                           type: number
 *                           format: decimal
 *                           description: 总支付金额
 *                         totalReceived:
 *                           type: number
 *                           format: decimal
 *                           description: 总收入金额
 *                         pendingPayments:
 *                           type: integer
 *                           description: 待支付订单数
 *                     savings:
 *                       type: object
 *                       properties:
 *                         totalSaved:
 *                           type: number
 *                           format: decimal
 *                           description: 总节省金额
 *                         averageSavings:
 *                           type: number
 *                           format: decimal
 *                           description: 平均节省比例
 *                     memberSince:
 *                       type: string
 *                       format: date-time
 *                       description: 注册时间
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /statistics/carpool/{id}:
 *   get:
 *     summary: 获取拼车统计
 *     description: 获取指定拼车的统计数据（创建者可见）
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 拼车ID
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
 *                   type: object
 *                   properties:
 *                     overview:
 *                       type: object
 *                       properties:
 *                         totalRevenue:
 *                           type: number
 *                           format: decimal
 *                           description: 总收入
 *                         collectedAmount:
 *                           type: number
 *                           format: decimal
 *                           description: 已收金额
 *                         pendingAmount:
 *                           type: number
 *                           format: decimal
 *                           description: 待收金额
 *                         occupancyRate:
 *                           type: number
 *                           description: 座位占用率（百分比）
 *                     participants:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           description: 参与人数
 *                         active:
 *                           type: integer
 *                           description: 活跃成员数
 *                         churnRate:
 *                           type: number
 *                           description: 流失率（百分比）
 *                     paymentHistory:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           amount:
 *                             type: number
 *                             format: decimal
 *                           paidCount:
 *                             type: integer
 *                             description: 已支付人数
 *       403:
 *         description: 无权限（非创建者）
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: 拼车不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /statistics/revenue:
 *   get:
 *     summary: 获取收入统计
 *     description: 获取平台收入统计（需要管理员权限）
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           default: monthly
 *         description: 统计周期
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
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalRevenue:
 *                           type: number
 *                           format: decimal
 *                           description: 总收入
 *                         platformFees:
 *                           type: number
 *                           format: decimal
 *                           description: 平台服务费
 *                         netRevenue:
 *                           type: number
 *                           format: decimal
 *                           description: 净收入
 *                         growth:
 *                           type: number
 *                           description: 增长率（百分比）
 *                     breakdown:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           revenue:
 *                             type: number
 *                             format: decimal
 *                           transactions:
 *                             type: integer
 *                           averageAmount:
 *                             type: number
 *                             format: decimal
 *                     topProducts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           productId:
 *                             type: string
 *                             format: uuid
 *                           productName:
 *                             type: string
 *                           revenue:
 *                             type: number
 *                             format: decimal
 *                           percentage:
 *                             type: number
 *                             description: 占比（百分比）
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: 无权限
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /statistics/dashboard:
 *   get:
 *     summary: 获取仪表盘统计
 *     description: 获取管理员仪表盘的综合统计数据（需要管理员权限）
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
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
 *                   type: object
 *                   properties:
 *                     realtime:
 *                       type: object
 *                       properties:
 *                         onlineUsers:
 *                           type: integer
 *                           description: 在线用户数
 *                         activeTransactions:
 *                           type: integer
 *                           description: 进行中的交易数
 *                         todayRevenue:
 *                           type: number
 *                           format: decimal
 *                           description: 今日收入
 *                         newUsers:
 *                           type: integer
 *                           description: 今日新增用户
 *                     metrics:
 *                       type: object
 *                       properties:
 *                         userMetrics:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: integer
 *                             active:
 *                               type: integer
 *                             verified:
 *                               type: integer
 *                             conversionRate:
 *                               type: number
 *                         carpoolMetrics:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: integer
 *                             active:
 *                               type: integer
 *                             successRate:
 *                               type: number
 *                             averageOccupancy:
 *                               type: number
 *                         paymentMetrics:
 *                           type: object
 *                           properties:
 *                             totalTransactions:
 *                               type: integer
 *                             successRate:
 *                               type: number
 *                             averageAmount:
 *                               type: number
 *                               format: decimal
 *                             pendingAmount:
 *                               type: number
 *                               format: decimal
 *                     alerts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           type:
 *                             type: string
 *                             enum: [info, warning, error]
 *                           message:
 *                             type: string
 *                           timestamp:
 *                             type: string
 *                             format: date-time
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: 无权限
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */