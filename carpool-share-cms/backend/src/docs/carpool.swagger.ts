/**
 * @swagger
 * /carpools/public:
 *   get:
 *     summary: 获取公开拼车列表
 *     description: 获取所有正在招募的拼车信息（无需登录）
 *     tags: [Carpools]
 *     security: []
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
 *         description: 搜索关键词
 *       - in: query
 *         name: productId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 产品ID筛选
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, pricePerSeat, expiresAt]
 *           default: createdAt
 *         description: 排序字段
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: 排序方向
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
 *                     $ref: '#/components/schemas/Carpool'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *
 * @swagger
 * /carpools:
 *   get:
 *     summary: 获取拼车列表
 *     description: 获取拼车列表（需要登录）
 *     tags: [Carpools]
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
 *           enum: [recruiting, full, expired, cancelled]
 *         description: 状态筛选
 *       - in: query
 *         name: productId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 产品ID筛选
 *       - in: query
 *         name: creatorId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 创建者ID筛选
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: 搜索关键词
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
 *                     $ref: '#/components/schemas/Carpool'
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
 * /carpools:
 *   post:
 *     summary: 创建拼车
 *     description: 创建新的拼车组
 *     tags: [Carpools]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - productId
 *               - totalSeats
 *               - pricePerSeat
 *               - billingCycle
 *             properties:
 *               title:
 *                 type: string
 *                 description: 拼车标题
 *                 example: Netflix Premium 拼车组
 *               description:
 *                 type: string
 *                 description: 拼车描述
 *                 example: 寻找3位小伙伴一起拼Netflix Premium，每月仅需30元
 *               productId:
 *                 type: string
 *                 format: uuid
 *                 description: 产品ID
 *               totalSeats:
 *                 type: integer
 *                 minimum: 2
 *                 description: 总座位数
 *                 example: 4
 *               pricePerSeat:
 *                 type: number
 *                 format: decimal
 *                 description: 每个座位的价格
 *                 example: 30.00
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, yearly, one-time]
 *                 description: 计费周期
 *               nextBillingDate:
 *                 type: string
 *                 format: date
 *                 description: 下次计费日期
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *                 description: 过期时间
 *               image:
 *                 type: string
 *                 description: 拼车图片URL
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
 *                   $ref: '#/components/schemas/Carpool'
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
 * /carpools/{id}:
 *   get:
 *     summary: 获取拼车详情
 *     description: 获取指定拼车的详细信息
 *     tags: [Carpools]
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
 *                   $ref: '#/components/schemas/Carpool'
 *       404:
 *         description: 拼车不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /carpools/{id}:
 *   put:
 *     summary: 更新拼车信息
 *     description: 更新拼车信息（仅创建者可操作）
 *     tags: [Carpools]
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: 拼车标题
 *               description:
 *                 type: string
 *                 description: 拼车描述
 *               image:
 *                 type: string
 *                 description: 拼车图片URL
 *               nextBillingDate:
 *                 type: string
 *                 format: date
 *                 description: 下次计费日期
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *                 description: 过期时间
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
 *                   $ref: '#/components/schemas/Carpool'
 *       403:
 *         description: 无权限操作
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
 * /carpools/{id}/join:
 *   post:
 *     summary: 加入拼车
 *     description: 申请加入指定的拼车组
 *     tags: [Carpools]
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 description: 申请留言
 *                 example: 希望加入你们的Netflix拼车组
 *     responses:
 *       200:
 *         description: 申请成功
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
 *                       example: 成功加入拼车组
 *       400:
 *         description: 无法加入（如已满员、已加入等）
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
 * /carpools/{id}/leave:
 *   post:
 *     summary: 离开拼车
 *     description: 离开已加入的拼车组
 *     tags: [Carpools]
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
 *         description: 离开成功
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
 *                       example: 成功离开拼车组
 *       400:
 *         description: 无法离开（如创建者不能离开等）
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
 * /carpools/my:
 *   get:
 *     summary: 获取我的拼车
 *     description: 获取当前用户创建的或参与的拼车列表
 *     tags: [Carpools]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [creator, participant, all]
 *           default: all
 *         description: 角色筛选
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
 *                     $ref: '#/components/schemas/Carpool'
 *       401:
 *         description: 未认证
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */