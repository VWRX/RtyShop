-- Sample products for the enhanced Telegram shop catalog
-- Execute these commands using your database management tool or admin interface

-- Telegram Stars Products (Current official prices converted to USD)
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('⭐ 50 Telegram Stars', 'Пакет из 50 Telegram Stars для поддержки каналов и ботов. Мгновенная доставка на ваш аккаунт.', 'telegram_stars', 0.035, 1000, 'USD', true, true, 1, 50, datetime('now'), datetime('now')),
('⭐ 100 Telegram Stars', 'Пакет из 100 Telegram Stars. Отличный выбор для активных пользователей.', 'telegram_stars', 0.07, 1000, 'USD', true, true, 1, 25, datetime('now'), datetime('now')),
('⭐ 250 Telegram Stars', 'Пакет из 250 Telegram Stars. Популярный выбор среди пользователей.', 'telegram_stars', 0.16, 1000, 'USD', true, true, 1, 10, datetime('now'), datetime('now')),
('⭐ 500 Telegram Stars', 'Пакет из 500 Telegram Stars. Выгодный пакет для частого использования.', 'telegram_stars', 0.31, 1000, 'USD', true, true, 1, 10, datetime('now'), datetime('now')),
('⭐ 1000 Telegram Stars', 'Пакет из 1000 Telegram Stars. Лучшее соотношение цены и качества.', 'telegram_stars', 0.60, 1000, 'USD', true, true, 1, 5, datetime('now'), datetime('now')),
('⭐ 2500 Telegram Stars', 'Пакет из 2500 Telegram Stars. Для серьёзных пользователей и бизнеса.', 'telegram_stars', 1.46, 500, 'USD', true, true, 1, 3, datetime('now'), datetime('now')),
('⭐ 5000 Telegram Stars', 'Пакет из 5000 Telegram Stars. Максимальный пакет с лучшей скидкой.', 'telegram_stars', 2.92, 250, 'USD', true, true, 1, 2, datetime('now'), datetime('now'));

-- Popular Social Media Premium Accounts
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('📸 Instagram Premium Account', 'Верифицированный Instagram аккаунт с галочкой, 10K+ подписчиков, активная аудитория.', 'instagram_premium', 89.99, 50, 'USD', true, true, 1, 1, datetime('now'), datetime('now')),
('🎵 TikTok Verified Account', 'Верифицированный TikTok аккаунт с синей галочкой, 50K+ подписчиков, высокие просмотры.', 'tiktok_verified', 149.99, 25, 'USD', true, true, 1, 1, datetime('now'), datetime('now')),
('🐦 Twitter/X Blue Verified', 'Twitter/X аккаунт с синей галочкой, 25K+ подписчиков, органический рост.', 'twitter_verified', 199.99, 30, 'USD', true, true, 1, 1, datetime('now'), datetime('now')),
('📺 YouTube Monetized Channel', 'Монетизированный YouTube канал, 10K+ подписчиков, готов к заработку.', 'youtube_monetized', 299.99, 20, 'USD', true, true, 1, 1, datetime('now'), datetime('now')),
('📘 Facebook Business Page', 'Бизнес страница Facebook с верификацией, 15K+ подписчиков, активная аудитория.', 'facebook_business', 129.99, 35, 'USD', true, true, 1, 1, datetime('now'), datetime('now')),
('💼 LinkedIn Premium Profile', 'LinkedIn Premium профиль с верификацией, 5K+ связей, для бизнеса.', 'linkedin_premium', 179.99, 40, 'USD', true, true, 1, 1, datetime('now'), datetime('now'));

-- Instagram Boosting Services
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('📸 1000 Instagram Followers', 'Качественные подписчики Instagram, живые аккаунты, постепенная накрутка.', 'instagram_boost', 12.99, 10000, 'USD', true, false, 1, 50, datetime('now'), datetime('now')),
('❤️ 5000 Instagram Likes', 'Лайки для постов Instagram, быстрая доставка, безопасно для аккаунта.', 'instagram_boost', 8.99, 10000, 'USD', true, false, 1, 20, datetime('now'), datetime('now')),
('👁️ 50000 Instagram Views', 'Просмотры для видео Instagram, увеличение охвата, органический вид.', 'instagram_boost', 15.99, 5000, 'USD', true, false, 1, 10, datetime('now'), datetime('now')),
('💬 500 Instagram Comments', 'Комментарии для постов Instagram, качественные, на русском/английском языке.', 'instagram_boost', 25.99, 1000, 'USD', true, false, 1, 5, datetime('now'), datetime('now'));

-- TikTok Boosting Services
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('🎵 5000 TikTok Followers', 'Подписчики TikTok, высокое качество, постепенное добавление.', 'tiktok_boost', 18.99, 5000, 'USD', true, false, 1, 20, datetime('now'), datetime('now')),
('❤️ 10000 TikTok Likes', 'Лайки для видео TikTok, быстрая накрутка, безопасно.', 'tiktok_boost', 11.99, 8000, 'USD', true, false, 1, 30, datetime('now'), datetime('now')),
('👁️ 100000 TikTok Views', 'Просмотры для TikTok видео, увеличение популярности.', 'tiktok_boost', 9.99, 10000, 'USD', true, false, 1, 25, datetime('now'), datetime('now')),
('📱 1000 TikTok Shares', 'Репосты TikTok видео, увеличение охвата и вирусности.', 'tiktok_boost', 22.99, 2000, 'USD', true, false, 1, 10, datetime('now'), datetime('now'));

-- YouTube Boosting Services
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('📺 2000 YouTube Subscribers', 'Подписчики YouTube канала, качественные аккаунты, медленная накрутка.', 'youtube_boost', 29.99, 3000, 'USD', true, false, 1, 15, datetime('now'), datetime('now')),
('👍 5000 YouTube Likes', 'Лайки для YouTube видео, повышение рейтинга в поиске.', 'youtube_boost', 16.99, 5000, 'USD', true, false, 1, 20, datetime('now'), datetime('now')),
('👁️ 50000 YouTube Views', 'Просмотры YouTube видео, увеличение популярности канала.', 'youtube_boost', 24.99, 5000, 'USD', true, false, 1, 20, datetime('now'), datetime('now')),
('💬 200 YouTube Comments', 'Комментарии для YouTube видео, качественные, разнообразные.', 'youtube_boost', 34.99, 1000, 'USD', true, false, 1, 5, datetime('now'), datetime('now'));

-- Twitter/X Boosting Services  
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('🐦 3000 Twitter Followers', 'Подписчики Twitter/X, активные аккаунты, органический рост.', 'twitter_boost', 21.99, 4000, 'USD', true, false, 1, 15, datetime('now'), datetime('now')),
('❤️ 2000 Twitter Likes', 'Лайки для твитов, увеличение вовлеченности.', 'twitter_boost', 13.99, 6000, 'USD', true, false, 1, 25, datetime('now'), datetime('now')),
('🔄 1000 Twitter Retweets', 'Ретвиты для расширения охвата ваших твитов.', 'twitter_boost', 19.99, 3000, 'USD', true, false, 1, 15, datetime('now'), datetime('now')),
('💬 500 Twitter Replies', 'Ответы на твиты, увеличение интерактивности.', 'twitter_boost', 27.99, 1500, 'USD', true, false, 1, 8, datetime('now'), datetime('now'));

-- Facebook Boosting Services
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('📘 2500 Facebook Likes', 'Лайки для страницы Facebook, увеличение популярности.', 'facebook_boost', 17.99, 4000, 'USD', true, false, 1, 20, datetime('now'), datetime('now')),
('👥 1500 Facebook Followers', 'Подписчики Facebook страницы, качественные аккаунты.', 'facebook_boost', 23.99, 3000, 'USD', true, false, 1, 15, datetime('now'), datetime('now')),
('📱 1000 Facebook Shares', 'Репосты Facebook постов, увеличение охвата.', 'facebook_boost', 26.99, 2000, 'USD', true, false, 1, 10, datetime('now'), datetime('now'));

-- Telegram Boosting Services
INSERT INTO products (name, description, category, price, stock_quantity, currency, is_active, auto_delivery, min_order_quantity, max_order_quantity, created_at, updated_at) VALUES
('📱 5000 Telegram Members', 'Участники Telegram канала/группы, активные пользователи.', 'telegram_boost', 35.99, 2000, 'USD', true, false, 1, 10, datetime('now'), datetime('now')),
('👁️ 25000 Telegram Views', 'Просмотры постов Telegram канала, увеличение охвата.', 'telegram_boost', 14.99, 5000, 'USD', true, false, 1, 25, datetime('now'), datetime('now')),
('❤️ 2000 Telegram Reactions', 'Реакции на посты Telegram канала, разнообразные эмодзи.', 'telegram_boost', 19.99, 3000, 'USD', true, false, 1, 15, datetime('now'), datetime('now'));