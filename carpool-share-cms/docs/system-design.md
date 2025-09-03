# 拼车订阅服务CMS系统设计

## 系统角色
1. **超级管理员** - 系统所有权限
2. **管理员** - 管理拼车项目和用户
3. **拼车发起人** - 创建和管理自己的拼车项目
4. **普通用户** - 参与拼车项目

## 核心功能模块

### 1. 用户管理系统
- 用户注册/登录/找回密码
- 用户资料管理
- 实名认证
- 支付方式绑定
- 信用评分系统

### 2. 拼车项目管理
- 创建拼车项目（选择服务、设置人数、价格等）
- 项目审核机制
- 成员管理（邀请、踢出、转让组长）
- 账单管理（自动分摊、收款提醒）
- 项目状态管理（招募中、已满员、已过期等）

### 3. 支付与账单系统
- 多种支付方式（支付宝、微信、银行卡）
- 自动扣款
- 账单生成与分摊
- 逾期管理
- 退款处理

### 4. 消息通知系统
- 站内信
- 邮件通知
- 短信通知
- 微信/Telegram通知

### 5. 数据统计分析
- 用户增长趋势
- 拼车项目统计
- 收入分析
- 用户行为分析

### 6. 客户服务系统
- 工单系���
- 在线客服
- FAQ管理
- 用户反馈

## 数据库设计

### users 用户表
- id
- email
- phone
- password
- name
- avatar
- role (super_admin/admin/organizer/member)
- status (active/inactive/banned)
- credit_score
- real_name_verified
- payment_methods
- created_at
- updated_at

### carpools 拼车项目表
- id
- organizer_id (发起人)
- service_id (服务ID)
- name
- description
- plan_type
- original_price
- shared_price
- max_members
- current_members
- billing_cycle
- next_billing_date
- status (pending/active/full/expired/cancelled)
- auto_renew
- rules (JSON)
- credentials (加密存储)
- created_at
- updated_at

### services 服务表
- id
- name
- category
- icon
- image
- description
- plans (JSON)
- supported_regions
- created_at
- updated_at

### carpool_members 拼车成员表
- id
- carpool_id
- user_id
- role (organizer/member)
- status (pending/active/expired/removed)
- joined_at
- last_payment_at
- payment_status

### transactions 交易记录表
- id
- user_id
- carpool_id
- type (payment/refund/withdrawal)
- amount
- payment_method
- status
- reference_no
- created_at

### notifications 通知表
- id
- user_id
- type
- title
- content
- read_status
- created_at

### support_tickets 工单表
- id
- user_id
- title
- description
- status
- priority
- assigned_to
- created_at
- updated_at