-- Veyra 10-Creator Showcase Seed Script (Users, Profiles, Follows, Posts, Media, Likes, Comments, Stories)
-- Safe to run multiple times in Supabase SQL Editor.
-- Automatically connects ALL existing auth.users (including your current account) to follow the 10 creators
-- so their posts and 24-hour stories appear immediately in your Feed!

DO $$
DECLARE
  v_u1  uuid := '11111111-1111-4111-8111-111111111101';
  v_u2  uuid := '11111111-1111-4111-8111-111111111102';
  v_u3  uuid := '11111111-1111-4111-8111-111111111103';
  v_u4  uuid := '11111111-1111-4111-8111-111111111104';
  v_u5  uuid := '11111111-1111-4111-8111-111111111105';
  v_u6  uuid := '11111111-1111-4111-8111-111111111106';
  v_u7  uuid := '11111111-1111-4111-8111-111111111107';
  v_u8  uuid := '11111111-1111-4111-8111-111111111108';
  v_u9  uuid := '11111111-1111-4111-8111-111111111109';
  v_u10 uuid := '11111111-1111-4111-8111-111111111110';

  v_p1  uuid := '22222222-2222-4222-8222-222222222201';
  v_p2  uuid := '22222222-2222-4222-8222-222222222202';
  v_p3  uuid := '22222222-2222-4222-8222-222222222203';
  v_p4  uuid := '22222222-2222-4222-8222-222222222204';
  v_p5  uuid := '22222222-2222-4222-8222-222222222205';
  v_p6  uuid := '22222222-2222-4222-8222-222222222206';
  v_p7  uuid := '22222222-2222-4222-8222-222222222207';
  v_p8  uuid := '22222222-2222-4222-8222-222222222208';
  v_p9  uuid := '22222222-2222-4222-8222-222222222209';
  v_p10 uuid := '22222222-2222-4222-8222-222222222210';

  v_existing RECORD;
BEGIN
  -- 1. Create 10 realistic creator accounts in auth.users (password: Password123!)
  INSERT INTO auth.users (
    id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES
    (v_u1,  'authenticated', 'authenticated', 'layla.hassan@veyra.social',    crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"layla_studio","display_name":"Layla Hassan"}',   now() - interval '20 days', now()),
    (v_u2,  'authenticated', 'authenticated', 'zayd.warsame@veyra.social',    crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"zayd_visuals","display_name":"Zayd Warsame"}',   now() - interval '18 days', now()),
    (v_u3,  'authenticated', 'authenticated', 'hana.osman@veyra.social',      crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"hana_culinary","display_name":"Hana Osman"}',    now() - interval '16 days', now()),
    (v_u4,  'authenticated', 'authenticated', 'tariq.ahmed@veyra.social',     crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"tariq_tech","display_name":"Tariq Ahmed"}',      now() - interval '14 days', now()),
    (v_u5,  'authenticated', 'authenticated', 'amina.duale@veyra.social',     crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"amina_wander","display_name":"Amina Duale"}',    now() - interval '12 days', now()),
    (v_u6,  'authenticated', 'authenticated', 'khalid.farah@veyra.social',    crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"khalid_fit","display_name":"Khalid Farah"}',     now() - interval '10 days', now()),
    (v_u7,  'authenticated', 'authenticated', 'nadia.ali@veyra.social',       crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"nadia_design","display_name":"Nadia Ali"}',      now() - interval '9 days',  now()),
    (v_u8,  'authenticated', 'authenticated', 'omar.shirwa@veyra.social',     crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"omar_frames","display_name":"Omar Shirwa"}',     now() - interval '8 days',  now()),
    (v_u9,  'authenticated', 'authenticated', 'maryam.nur@veyra.social',      crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"maryam_reads","display_name":"Maryam Nur"}',     now() - interval '7 days',  now()),
    (v_u10, 'authenticated', 'authenticated', 'yusuf.abdi@veyra.social',      crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"username":"yusuf_builds","display_name":"Yusuf Abdi"}',     now() - interval '6 days',  now())
  ON CONFLICT (id) DO UPDATE SET
    email_confirmed_at = coalesce(auth.users.email_confirmed_at, now());

  -- 2. Upsert 10 creator profiles with crisp Unsplash portraits
  INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, website, role, status) VALUES
    (v_u1,  'layla_studio',  'Layla Hassan',  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', 'Architectural photographer & creative director. Capturing quiet geometric light.', 'https://laylahassan.co', 'user', 'active'),
    (v_u2,  'zayd_visuals',  'Zayd Warsame',  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', 'Documentary & street photographer. Walking the world with a 35mm lens.', 'https://zaydvisuals.com', 'user', 'active'),
    (v_u3,  'hana_culinary', 'Hana Osman',    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80', 'Pastry chef & food stylist. Fresh citrus, cardamom, and coastal breakfasts.', 'https://hanaskitchen.com', 'user', 'active'),
    (v_u4,  'tariq_tech',    'Tariq Ahmed',   'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', 'Building software & AI interfaces. Minimalist setups and specialty coffee.', 'https://tariq.dev', 'user', 'active'),
    (v_u5,  'amina_wander',  'Amina Duale',   'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80', 'Travel writer & ocean lover. Collecting sunsets and coastal stories.', 'https://aminaduale.com', 'user', 'active'),
    (v_u6,  'khalid_fit',    'Khalid Farah',  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80', 'Endurance runner & wellness coach. Sunrise miles and mindful habits.', 'https://khalidfarah.fit', 'user', 'active'),
    (v_u7,  'nadia_design',  'Nadia Ali',     'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', 'Product designer crafting calm, human-centered digital experiences.', 'https://nadiaali.design', 'user', 'active'),
    (v_u8,  'omar_frames',   'Omar Shirwa',   'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80', 'Filmmaker & colorist exploring East African cinema and coastal architecture.', 'https://omarframes.studio', 'user', 'active'),
    (v_u9,  'maryam_reads',  'Maryam Nur',    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80', 'Essays, slow mornings, matcha, and independent bookshops.', 'https://maryamnur.blog', 'user', 'active'),
    (v_u10, 'yusuf_builds',  'Yusuf Abdi',    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', 'Full-stack engineer & open-source builder. Shipping clean products.', 'https://yusufabdi.dev', 'user', 'active')
  ON CONFLICT (id) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    avatar_url = EXCLUDED.avatar_url,
    bio = EXCLUDED.bio,
    website = EXCLUDED.website,
    status = 'active';

  -- 3. Make ALL existing users in auth.users follow all 10 creators (so Feed & Stories populate immediately!)
  FOR v_existing IN SELECT id FROM auth.users LOOP
    INSERT INTO public.follows (follower_id, following_id)
    SELECT v_existing.id, p_id
    FROM unnest(ARRAY[v_u1, v_u2, v_u3, v_u4, v_u5, v_u6, v_u7, v_u8, v_u9, v_u10]) AS p_id
    WHERE v_existing.id <> p_id
    ON CONFLICT (follower_id, following_id) DO NOTHING;
  END LOOP;

  -- 4. Insert 10 high-quality Posts (one from each creator, staggered timestamps)
  INSERT INTO public.posts (id, author_id, caption, visibility, status, created_at) VALUES
    (v_p1,  v_u1,  'Warm afternoon light falling across concrete and glass. Finding symmetry in modern city angles.', 'public', 'active', now() - interval '25 minutes'),
    (v_p2,  v_u4,  'Clean workspace, fresh pour-over brew, and deep focus mode. Shipping the new Veyra release today.', 'public', 'active', now() - interval '1 hour'),
    (v_p3,  v_u5,  'Quiet morning by the ocean shores. Watching the turquoise tides roll in never gets old.', 'public', 'active', now() - interval '2 hours'),
    (v_p4,  v_u3,  'Morning cardamom latte & fresh pastry prep. The best way to welcome the weekend!', 'public', 'active', now() - interval '4 hours'),
    (v_p5,  v_u7,  'Refining typography and spacing systems in Figma. Good design feels effortless when you remove the noise.', 'public', 'active', now() - interval '6 hours'),
    (v_p6,  v_u2,  'Golden hour in the old quarter. Streets alive with movement, warm shadows, and timeless stories.', 'public', 'active', now() - interval '9 hours'),
    (v_p7,  v_u6,  'Sunrise 10km coastal run complete. Fresh ocean air and consistency set the tone for the whole day.', 'public', 'active', now() - interval '12 hours'),
    (v_p8,  v_u8,  'Color grading tonight''s short film sequence. Moody highlights and natural skin tones.', 'public', 'active', now() - interval '16 hours'),
    (v_p9,  v_u9,  'Slow Sunday afternoon with a stack of essays and iced matcha by the window.', 'public', 'active', now() - interval '1 day'),
    (v_p10, v_u10, 'Night skyline after the rain. Reflections, neon, and late-night inspiration.', 'public', 'active', now() - interval '2 days')
  ON CONFLICT (id) DO NOTHING;

  -- 5. Insert Post Media (crisp Unsplash photography)
  INSERT INTO public.post_media (id, post_id, url, file_id, position) VALUES
    ('33333333-3333-4333-8333-333333333301', v_p1,  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1080&q=80', 'showcase_media_1', 0),
    ('33333333-3333-4333-8333-333333333302', v_p2,  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1080&q=80', 'showcase_media_2', 0),
    ('33333333-3333-4333-8333-333333333303', v_p3,  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1080&q=80', 'showcase_media_3', 0),
    ('33333333-3333-4333-8333-333333333304', v_p4,  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1080&q=80', 'showcase_media_4', 0),
    ('33333333-3333-4333-8333-333333333305', v_p5,  'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1080&q=80', 'showcase_media_5', 0),
    ('33333333-3333-4333-8333-333333333306', v_p6,  'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1080&q=80', 'showcase_media_6', 0),
    ('33333333-3333-4333-8333-333333333307', v_p7,  'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1080&q=80', 'showcase_media_7', 0),
    ('33333333-3333-4333-8333-333333333308', v_p8,  'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1080&q=80', 'showcase_media_8', 0),
    ('33333333-3333-4333-8333-333333333309', v_p9,  'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1080&q=80', 'showcase_media_9', 0),
    ('33333333-3333-4333-8333-333333333310', v_p10, 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1080&q=80', 'showcase_media_10', 0)
  ON CONFLICT (id) DO NOTHING;

  -- 6. Insert Likes & Comments for realistic engagement counts
  INSERT INTO public.likes (post_id, user_id) VALUES
    (v_p1, v_u2), (v_p1, v_u4), (v_p1, v_u5), (v_p1, v_u7), (v_p1, v_u9),
    (v_p2, v_u1), (v_p2, v_u7), (v_p2, v_u10), (v_p2, v_u6),
    (v_p3, v_u1), (v_p3, v_u3), (v_p3, v_u6), (v_p3, v_u8), (v_p3, v_u9),
    (v_p4, v_u1), (v_p4, v_u2), (v_p4, v_u5), (v_p4, v_u9),
    (v_p5, v_u4), (v_p5, v_u10), (v_p5, v_u1),
    (v_p6, v_u1), (v_p6, v_u5), (v_p6, v_u8),
    (v_p7, v_u2), (v_p7, v_u4), (v_p7, v_u5),
    (v_p8, v_u1), (v_p8, v_u2), (v_p8, v_u7),
    (v_p9, v_u3), (v_p9, v_u5), (v_p9, v_u7),
    (v_p10, v_u4), (v_p10, v_u8)
  ON CONFLICT (user_id, post_id) DO NOTHING;

  INSERT INTO public.comments (id, post_id, author_id, body) VALUES
    ('44444444-4444-4444-8444-444444444401', v_p1, v_u7, 'The natural light in this frame is unreal!'),
    ('44444444-4444-4444-8444-444444444402', v_p2, v_u10, 'Super clean desk setup! Excited to try the new release.'),
    ('44444444-4444-4444-8444-444444444403', v_p3, v_u3, 'Nothing beats morning ocean air!'),
    ('44444444-4444-4444-8444-444444444404', v_p4, v_u9, 'Cardamom latte is undefeated.')
  ON CONFLICT (id) DO NOTHING;

  -- 7. Insert 10 Active 24-Hour Stories (refreshes expires_at so they are always visible!)
  INSERT INTO public.stories (id, user_id, image_url, caption, created_at, expires_at) VALUES
    ('55555555-5555-4555-8555-555555555501', v_u1,  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', 'Studio light study', now() - interval '1 hour',  now() + interval '23 hours'),
    ('55555555-5555-4555-8555-555555555502', v_u2,  'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=900&q=80', 'Golden hour walk',   now() - interval '2 hours', now() + interval '22 hours'),
    ('55555555-5555-4555-8555-555555555503', v_u3,  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80', 'Fresh out of the oven', now() - interval '2 hours', now() + interval '22 hours'),
    ('55555555-5555-4555-8555-555555555504', v_u4,  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80', 'Late afternoon build', now() - interval '3 hours', now() + interval '21 hours'),
    ('55555555-5555-4555-8555-555555555505', v_u5,  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80', 'Mountain horizon',   now() - interval '4 hours', now() + interval '20 hours'),
    ('55555555-5555-4555-8555-555555555506', v_u6,  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80', 'Morning warm-up',    now() - interval '5 hours', now() + interval '19 hours'),
    ('55555555-5555-4555-8555-555555555507', v_u7,  'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=80', 'Design tokens & type', now() - interval '5 hours', now() + interval '19 hours'),
    ('55555555-5555-4555-8555-555555555508', v_u8,  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80', 'On set today',       now() - interval '6 hours', now() + interval '18 hours'),
    ('55555555-5555-4555-8555-555555555509', v_u9,  'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=80', 'Matcha break',       now() - interval '7 hours', now() + interval '17 hours'),
    ('55555555-5555-4555-8555-555555555510', v_u10, 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80', 'Clean code session', now() - interval '8 hours', now() + interval '16 hours')
  ON CONFLICT (id) DO UPDATE SET
    expires_at = now() + interval '24 hours';

END $$;
