-- Veyra 10-Creator Showcase Seed Script (Conflict-Free & Idempotent)
-- Works cleanly even if supabase/seed.sql was already executed!
-- Reuses existing profiles by username or creates missing creators, then seeds
-- follows for all existing users, 10 photo posts, likes, comments, and 10 active 24h stories.

DO $$
DECLARE
  v_u1  uuid;
  v_u2  uuid;
  v_u3  uuid;
  v_u4  uuid;
  v_u5  uuid;
  v_u6  uuid;
  v_u7  uuid;
  v_u8  uuid;
  v_u9  uuid;
  v_u10 uuid;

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

  -- Helper creator list
  v_creators jsonb := '[
    {"id":"11111111-1111-4111-8111-111111111101","email":"layla.hassan@veyra.social","username":"layla_studio","display_name":"Layla Hassan","avatar":"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80","bio":"Architectural photographer & creative director. Capturing quiet geometric light.","website":"https://laylahassan.co"},
    {"id":"11111111-1111-4111-8111-111111111102","email":"zayd.warsame@veyra.social","username":"zayd_visuals","display_name":"Zayd Warsame","avatar":"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80","bio":"Documentary & street photographer. Walking the world with a 35mm lens.","website":"https://zaydvisuals.com"},
    {"id":"11111111-1111-4111-8111-111111111103","email":"hana.osman@veyra.social","username":"hana_culinary","display_name":"Hana Osman","avatar":"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80","bio":"Pastry chef & food stylist. Fresh citrus, cardamom, and coastal breakfasts.","website":"https://hanaskitchen.com"},
    {"id":"11111111-1111-4111-8111-111111111104","email":"tariq.ahmed@veyra.social","username":"tariq_tech","display_name":"Tariq Ahmed","avatar":"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80","bio":"Building software & AI interfaces. Minimalist setups and specialty coffee.","website":"https://tariq.dev"},
    {"id":"11111111-1111-4111-8111-111111111105","email":"amina.duale@veyra.social","username":"amina_wander","display_name":"Amina Duale","avatar":"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80","bio":"Travel writer & ocean lover. Collecting sunsets and coastal stories.","website":"https://aminaduale.com"},
    {"id":"11111111-1111-4111-8111-111111111106","email":"khalid.farah@veyra.social","username":"khalid_fit","display_name":"Khalid Farah","avatar":"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80","bio":"Endurance runner & wellness coach. Sunrise miles and mindful habits.","website":"https://khalidfarah.fit"},
    {"id":"11111111-1111-4111-8111-111111111107","email":"nadia.ali@veyra.social","username":"nadia_design","display_name":"Nadia Ali","avatar":"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80","bio":"Product designer crafting calm, human-centered digital experiences.","website":"https://nadiaali.design"},
    {"id":"11111111-1111-4111-8111-111111111108","email":"omar.shirwa@veyra.social","username":"omar_frames","display_name":"Omar Shirwa","avatar":"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80","bio":"Filmmaker & colorist exploring East African cinema and coastal architecture.","website":"https://omarframes.studio"},
    {"id":"11111111-1111-4111-8111-111111111109","email":"maryam.nur@veyra.social","username":"maryam_reads","display_name":"Maryam Nur","avatar":"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80","bio":"Essays, slow mornings, matcha, and independent bookshops.","website":"https://maryamnur.blog"},
    {"id":"11111111-1111-4111-8111-111111111110","email":"yusuf.abdi@veyra.social","username":"yusuf_builds","display_name":"Yusuf Abdi","avatar":"https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80","bio":"Full-stack engineer & open-source builder. Shipping clean products.","website":"https://yusufabdi.dev"}
  ]'::jsonb;
  v_item jsonb;
  v_uid uuid;
BEGIN
  -- 1. Resolve or create each of the 10 creators without duplicate username errors
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_creators) LOOP
    SELECT id INTO v_uid
    FROM public.profiles
    WHERE username = v_item->>'username'
    LIMIT 1;

    IF v_uid IS NULL THEN
      SELECT id INTO v_uid
      FROM auth.users
      WHERE lower(email) = lower(v_item->>'email')
      LIMIT 1;
    END IF;

    IF v_uid IS NULL THEN
      v_uid := (v_item->>'id')::uuid;
      INSERT INTO auth.users (
        id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at
      ) VALUES (
        v_uid,
        'authenticated',
        'authenticated',
        v_item->>'email',
        crypt('Password123!', gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object(
          'username', v_item->>'username',
          'display_name', v_item->>'display_name'
        ),
        now() - interval '10 days',
        now()
      )
      ON CONFLICT (id) DO NOTHING;
    END IF;

    INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, website, role, status)
    VALUES (
      v_uid,
      v_item->>'username',
      v_item->>'display_name',
      v_item->>'avatar',
      v_item->>'bio',
      v_item->>'website',
      'user',
      'active'
    )
    ON CONFLICT (id) DO UPDATE SET
      display_name = EXCLUDED.display_name,
      avatar_url = EXCLUDED.avatar_url,
      bio = EXCLUDED.bio,
      website = EXCLUDED.website,
      status = 'active';
  END LOOP;

  -- Lookup resolved UUIDs
  SELECT id INTO v_u1  FROM public.profiles WHERE username = 'layla_studio'  LIMIT 1;
  SELECT id INTO v_u2  FROM public.profiles WHERE username = 'zayd_visuals'  LIMIT 1;
  SELECT id INTO v_u3  FROM public.profiles WHERE username = 'hana_culinary' LIMIT 1;
  SELECT id INTO v_u4  FROM public.profiles WHERE username = 'tariq_tech'    LIMIT 1;
  SELECT id INTO v_u5  FROM public.profiles WHERE username = 'amina_wander'  LIMIT 1;
  SELECT id INTO v_u6  FROM public.profiles WHERE username = 'khalid_fit'    LIMIT 1;
  SELECT id INTO v_u7  FROM public.profiles WHERE username = 'nadia_design'  LIMIT 1;
  SELECT id INTO v_u8  FROM public.profiles WHERE username = 'omar_frames'   LIMIT 1;
  SELECT id INTO v_u9  FROM public.profiles WHERE username = 'maryam_reads'  LIMIT 1;
  SELECT id INTO v_u10 FROM public.profiles WHERE username = 'yusuf_builds'  LIMIT 1;

  -- 2. Make ALL existing users in auth.users follow all 10 creators (so Feed & Stories populate immediately!)
  FOR v_existing IN SELECT id FROM auth.users LOOP
    INSERT INTO public.follows (follower_id, following_id)
    SELECT v_existing.id, p_id
    FROM unnest(ARRAY[v_u1, v_u2, v_u3, v_u4, v_u5, v_u6, v_u7, v_u8, v_u9, v_u10]) AS p_id
    WHERE v_existing.id <> p_id
    ON CONFLICT (follower_id, following_id) DO NOTHING;
  END LOOP;

  -- 3. Insert 10 high-quality Posts (one from each creator, staggered timestamps)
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

  -- 4. Insert Post Media (crisp Unsplash photography)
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

  -- 5. Insert Likes & Comments for realistic engagement counts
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

  -- 6. Insert 10 Active 24-Hour Stories (refreshes expires_at so they are always visible!)
  INSERT INTO public.stories (id, user_id, image_url, caption, created_at, expires_at) VALUES
    ('55555555-5555-4555-8555-555555555501', v_u1,  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', 'Studio light study',    now() - interval '1 hour',  now() + interval '23 hours'),
    ('55555555-5555-4555-8555-555555555502', v_u2,  'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=900&q=80', 'Golden hour walk',      now() - interval '2 hours', now() + interval '22 hours'),
    ('55555555-5555-4555-8555-555555555503', v_u3,  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80', 'Fresh out of the oven', now() - interval '2 hours', now() + interval '22 hours'),
    ('55555555-5555-4555-8555-555555555504', v_u4,  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80', 'Late afternoon build',  now() - interval '3 hours', now() + interval '21 hours'),
    ('55555555-5555-4555-8555-555555555505', v_u5,  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80', 'Mountain horizon',      now() - interval '4 hours', now() + interval '20 hours'),
    ('55555555-5555-4555-8555-555555555506', v_u6,  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80', 'Morning warm-up',       now() - interval '5 hours', now() + interval '19 hours'),
    ('55555555-5555-4555-8555-555555555507', v_u7,  'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=80', 'Design tokens & type',  now() - interval '5 hours', now() + interval '19 hours'),
    ('55555555-5555-4555-8555-555555555508', v_u8,  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80', 'On set today',          now() - interval '6 hours', now() + interval '18 hours'),
    ('55555555-5555-4555-8555-555555555509', v_u9,  'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=80', 'Matcha break',          now() - interval '7 hours', now() + interval '17 hours'),
    ('55555555-5555-4555-8555-555555555510', v_u10, 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80', 'Clean code session',    now() - interval '8 hours', now() + interval '16 hours')
  ON CONFLICT (id) DO UPDATE SET
    user_id = EXCLUDED.user_id,
    expires_at = now() + interval '24 hours';

END $$;
