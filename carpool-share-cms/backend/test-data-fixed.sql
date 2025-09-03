-- Insert test products with correct columns
INSERT INTO products (id, name, description, category, "originalPrice", "billingCycle", "maxSeats", "isActive", "createdAt", "updatedAt")
VALUES 
  ('550e8400-e29b-41d4-a716-446655440001', 'Netflix Premium', 'Netflix Premium subscription sharing', 'streaming', 17.99, 'monthly', 4, true, NOW(), NOW()),
  ('550e8400-e29b-41d4-a716-446655440002', 'Spotify Family', 'Spotify Family plan sharing', 'streaming', 15.99, 'monthly', 6, true, NOW(), NOW()),
  ('550e8400-e29b-41d4-a716-446655440003', 'YouTube Premium', 'YouTube Premium family sharing', 'streaming', 22.99, 'monthly', 5, true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert test carpools with correct columns
INSERT INTO carpools (id, title, description, "productId", "createdById", status, "maxParticipants", price, "startDate", "endDate", "createdAt", "updatedAt")
VALUES 
  ('660e8400-e29b-41d4-a716-446655440001', 'Netflix Premium Group 1', 'Join our Netflix Premium sharing group', '550e8400-e29b-41d4-a716-446655440001', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', 'active', 4, 4.50, NOW(), NOW() + INTERVAL '30 days', NOW(), NOW()),
  ('660e8400-e29b-41d4-a716-446655440002', 'Spotify Family Plan', 'Share Spotify Family subscription', '550e8400-e29b-41d4-a716-446655440002', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', 'recruiting', 6, 2.67, NOW(), NOW() + INTERVAL '30 days', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert test payments with correct columns
INSERT INTO payments (id, "transactionId", "userId", "carpoolId", amount, currency, "paymentMethod", status, "paidAt", "createdAt", "updatedAt", refunded)
VALUES 
  ('770e8400-e29b-41d4-a716-446655440001', 'TXN-001-NETFLIX', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', '660e8400-e29b-41d4-a716-446655440001', 4.50, 'USD', 'stripe', 'success', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days', false),
  ('770e8400-e29b-41d4-a716-446655440002', 'TXN-002-SPOTIFY', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', '660e8400-e29b-41d4-a716-446655440002', 2.67, 'USD', 'stripe', 'success', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days', false),
  ('770e8400-e29b-41d4-a716-446655440003', 'TXN-003-NETFLIX', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', '660e8400-e29b-41d4-a716-446655440001', 4.50, 'USD', 'alipay', 'pending', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', false)
ON CONFLICT (id) DO NOTHING;

-- Create more test users
INSERT INTO users (id, email, password, name, role, status, "emailVerified", "phoneVerified", "createdAt", "updatedAt")
SELECT 
  gen_random_uuid(),
  'user' || generate_series || '@example.com',
  '$2a$10$R6MalmqD/o35QQQgwBwtYuJJXXdx4VnmABl5aDByJ7XLzMSskUZbq', -- password: admin123
  'Test User ' || generate_series,
  'user',
  'active',
  true,
  false,
  NOW() - (generate_series || ' days')::interval,
  NOW() - (generate_series || ' days')::interval
FROM generate_series(1, 5)
ON CONFLICT (id) DO NOTHING;

-- Add some historical payment data for revenue statistics
INSERT INTO payments (id, "transactionId", "userId", "carpoolId", amount, currency, "paymentMethod", status, "paidAt", "createdAt", "updatedAt", refunded)
SELECT 
  gen_random_uuid(),
  'TXN-HIST-' || generate_series,
  'd3f33f9f-a5e7-4085-a7f0-96af624880de',
  '660e8400-e29b-41d4-a716-446655440001',
  4.50 + (random() * 2)::numeric(10,2),
  'USD',
  CASE WHEN random() > 0.5 THEN 'stripe' ELSE 'alipay' END,
  'success',
  NOW() - (generate_series || ' days')::interval,
  NOW() - (generate_series || ' days')::interval,
  NOW() - (generate_series || ' days')::interval,
  false
FROM generate_series(1, 30)
ON CONFLICT (id) DO NOTHING;