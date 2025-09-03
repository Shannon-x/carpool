/**
 * @swagger
 * /settings:
 *   get:
 *     summary: 获取系统设置
 *     description: 获取系统公开设置（无需登录）
 *     tags: [Settings]
 *     security: []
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
 *                     siteName:
 *                       type: string
 *                       description: 网站名称
 *                       example: Carpool Share CMS
 *                     siteDescription:
 *                       type: string
 *                       description: 网站描述
 *                     logoUrl:
 *                       type: string
 *                       description: Logo URL
 *                     contactEmail:
 *                       type: string
 *                       format: email
 *                       description: 联系邮箱
 *                     socialMedia:
 *                       type: object
 *                       properties:
 *                         facebook:
 *                           type: string
 *                         twitter:
 *                           type: string
 *                         instagram:
 *                           type: string
 *                     supportedPaymentMethods:
 *                       type: array
 *                       items:
 *                         type: string
 *                         enum: [alipay, wechat, stripe, paypal]
 *                     features:
 *                       type: object
 *                       properties:
 *                         emailVerification:
 *                           type: boolean
 *                         smsNotification:
 *                           type: boolean
 *                         multiLanguage:
 *                           type: boolean
 *
 * @swagger
 * /admin/settings:
 *   get:
 *     summary: 获取所有系统设置
 *     description: 获取所有系统设置（需要管理员权限）
 *     tags: [Settings]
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       key:
 *                         type: string
 *                         description: 设置键名
 *                       value:
 *                         type: string
 *                         description: 设置值
 *                       type:
 *                         type: string
 *                         enum: [string, number, boolean, json]
 *                         description: 值类型
 *                       category:
 *                         type: string
 *                         description: 设置分类
 *                       description:
 *                         type: string
 *                         description: 设置描述
 *                       isPublic:
 *                         type: boolean
 *                         description: 是否公开
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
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
 * /admin/settings/{key}:
 *   put:
 *     summary: 更新系统设置
 *     description: 更新指定的系统设置（需要管理员权限）
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *         description: 设置键名
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - value
 *             properties:
 *               value:
 *                 type: string
 *                 description: 设置值
 *               description:
 *                 type: string
 *                 description: 设置描述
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
 *                   type: object
 *                   properties:
 *                     key:
 *                       type: string
 *                     value:
 *                       type: string
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: 请求参数错误
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: 设置项不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /admin/settings:
 *   post:
 *     summary: 创建系统设置
 *     description: 创建新的系统设置项（需要管理员权限）
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - value
 *               - type
 *               - category
 *             properties:
 *               key:
 *                 type: string
 *                 description: 设置键名（唯一）
 *                 example: payment.commission_rate
 *               value:
 *                 type: string
 *                 description: 设置值
 *                 example: "0.05"
 *               type:
 *                 type: string
 *                 enum: [string, number, boolean, json]
 *                 description: 值类型
 *               category:
 *                 type: string
 *                 description: 设置分类
 *                 example: payment
 *               description:
 *                 type: string
 *                 description: 设置描述
 *                 example: 平台佣金比例
 *               isPublic:
 *                 type: boolean
 *                 default: false
 *                 description: 是否公开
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
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     key:
 *                       type: string
 *                     value:
 *                       type: string
 *                     type:
 *                       type: string
 *                     category:
 *                       type: string
 *       400:
 *         description: 请求参数错误或键名已存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * @swagger
 * /admin/settings/{key}:
 *   delete:
 *     summary: 删除系统设置
 *     description: 删除指定的系统设置项（需要管理员权限）
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *         description: 设置键名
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
 *                       example: 设置项删除成功
 *       400:
 *         description: 无法删除系统核心设置
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: 设置项不存在
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */