-- Insert test products
INSERT INTO products (id, name, description, price, status, "maxParticipants", "createdAt", "updatedAt")
VALUES 
  ('550e8400-e29b-41d4-a716-446655440001', 'Netflix Premium', 'Netflix Premium subscription sharing', 25.00, 'available', 4, NOW(), NOW()),
  ('550e8400-e29b-41d4-a716-446655440002', 'Spotify Family', 'Spotify Family plan sharing', 15.00, 'available', 6, NOW(), NOW()),
  ('550e8400-e29b-41d4-a716-446655440003', 'YouTube Premium', 'YouTube Premium family sharing', 20.00, 'available', 5, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert test carpools
INSERT INTO carpools (id, title, description, "productId", "createdById", status, "maxParticipants", price, "startDate", "endDate", "createdAt", "updatedAt")
VALUES 
  ('660e8400-e29b-41d4-a716-446655440001', 'Netflix Premium Group 1', 'Join our Netflix Premium sharing group', '550e8400-e29b-41d4-a716-446655440001', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', 'active', 4, 25.00, NOW(), NOW() + INTERVAL '30 days', NOW(), NOW()),
  ('660e8400-e29b-41d4-a716-446655440002', 'Spotify Family Plan', 'Share Spotify Family subscription', '550e8400-e29b-41d4-a716-446655440002', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', 'recruiting', 6, 15.00, NOW(), NOW() + INTERVAL '30 days', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert test payments
INSERT INTO payments (id, "transactionId", "userId", "carpoolId", amount, currency, "paymentMethod", status, "paidAt", "createdAt", "updatedAt", refunded)
VALUES 
  ('770e8400-e29b-41d4-a716-446655440001', 'TXN-001-NETFLIX', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', '660e8400-e29b-41d4-a716-446655440001', 25.00, 'USD', 'stripe', 'success', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days', false),
  ('770e8400-e29b-41d4-a716-446655440002', 'TXN-002-SPOTIFY', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', '660e8400-e29b-41d4-a716-446655440002', 15.00, 'USD', 'stripe', 'success', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days', false),
  ('770e8400-e29b-41d4-a716-446655440003', 'TXN-003-NETFLIX', 'd3f33f9f-a5e7-4085-a7f0-96af624880de', '660e8400-e29b-41d4-a716-446655440001', 25.00, 'USD', 'alipay', 'pending', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', false)
ON CONFLICT (id) DO NOTHING;

-- Add some historical data for statistics
INSERT INTO payments (id, "transactionId", "userId", "carpoolId", amount, currency, "paymentMethod", status, "paidAt", "createdAt", "updatedAt", refunded)
SELECT 
  gen_random_uuid(),
  'TXN-HIST-' || generate_series,
  'd3f33f9f-a5e7-4085-a7f0-96af624880de',
  '660e8400-e29b-41d4-a716-446655440001',
  25.00 + (random() * 20)::numeric(10,2),
  'USD',
  CASE WHEN random() > 0.5 THEN 'stripe' ELSE 'alipay' END,
  'success',
  NOW() - (generate_series || ' days')::interval,
  NOW() - (generate_series || ' days')::interval,
  NOW() - (generate_series || ' days')::interval,
  false
FROM generate_series(1, 30)
ON CONFLICT (id) DO NOTHING;