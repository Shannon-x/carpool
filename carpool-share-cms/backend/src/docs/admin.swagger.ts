/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: 获取用户列表
 *     description: 获取系统中所有用户（需要管理员权限）
 *     tags: [Admin]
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
 *         name: search
 *         schema:
 *           type: string
 *         description: 搜索关键词（姓名、邮箱）
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, admin]
 *         description: 用户角色筛选
 *       - in: query
 *         name: isVerified
 *         schema:
 *           type: boolean
 *         description: 邮箱验证状态筛选
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: 账号激活状态筛选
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
 *                     $ref: '#/components/schemas/User'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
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
 * /admin/users/{id}:
 *   put:
 *     summary: 更新用户信息
 *     description: 更新指定用户的信息（需要管理员权限）
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 用户ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: 用户姓名
 *               email:
 *                 type: string
 *                 format: email
 *                 description: 邮箱地址
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 description: 用户角色
 *               isActive:
 *                 type: boolean
 *                 description: 是否激活
 *               isVerified:
 *                 type: boolean
 *                 description: 邮箱是否已验证
 *     responses:
 *       200:
 *         description: 更新成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: 请求参数错误
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: 用户不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: 删除用户
 *     description: 删除指定用户（需要管理员权限）
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 用户ID
 *     responses:
 *       200:
 *         description: 删除成功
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
 *                     message:
 *                       type: string
 *                       example: 用户删除成功
 *       400:
 *         description: 无法删除（如管理员不能删除自己）
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: 用户不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /admin/products:
 *   post:
 *     summary: 创建产品
 *     description: 创建新产品（需要管理员权限）
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - category
 *               - price
 *               - maxSeats
 *             properties:
 *               name:
 *                 type: string
 *                 description: 产品名称
 *                 example: Netflix Premium
 *               description:
 *                 type: string
 *                 description: 产品描述
 *               category:
 *                 type: string
 *                 description: 产品分类
 *                 example: 流媒体
 *               price:
 *                 type: number
 *                 format: decimal
 *                 description: 产品价格
 *                 example: 125.00
 *               maxSeats:
 *                 type: integer
 *                 description: 最大座位数
 *                 example: 4
 *               image:
 *                 type: string
 *                 description: 产品图片URL
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 产品功能列表
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 description: 是否激活
 *     responses:
 *       201:
 *         description: 创建成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: 请求参数错误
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
 * /admin/products/{id}:
 *   put:
 *     summary: 更新产品
 *     description: 更新产品信息（需要管理员权限）
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 产品ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: 产品名称
 *               description:
 *                 type: string
 *                 description: 产品描述
 *               price:
 *                 type: number
 *                 format: decimal
 *                 description: 产品价格
 *               image:
 *                 type: string
 *                 description: 产品图片URL
 *               isActive:
 *                 type: boolean
 *                 description: 是否激活
 *     responses:
 *       200:
 *         description: 更新成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         description: 产品不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /admin/statistics:
 *   get:
 *     summary: 获取系统统计
 *     description: 获取系统整体统计数据（需要管理员权限）
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 统计开始日期
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 统计结束日期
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
 *                         totalUsers:
 *                           type: integer
 *                           description: 用户总数
 *                         activeUsers:
 *                           type: integer
 *                           description: 活跃用户数
 *                         totalCarpools:
 *                           type: integer
 *                           description: 拼车总数
 *                         activeCarpools:
 *                           type: integer
 *                           description: 进行中的拼车数
 *                         totalRevenue:
 *                           type: number
 *                           format: decimal
 *                           description: 总收入
 *                     trends:
 *                       type: object
 *                       properties:
 *                         userGrowth:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               date:
 *                                 type: string
 *                                 format: date
 *                               count:
 *                                 type: integer
 *                         revenueGrowth:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               date:
 *                                 type: string
 *                                 format: date
 *                               amount:
 *                                 type: number
 *                                 format: decimal
 *       403:
 *         description: 无权限
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */