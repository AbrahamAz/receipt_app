-- Users profile (extends auth.users)
CREATE TABLE public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name    TEXT,
  avatar_url      TEXT,
  username        TEXT UNIQUE,
  subscription    TEXT NOT NULL DEFAULT 'free',
  stripe_customer TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Stores
CREATE TABLE public.stores (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id         UUID REFERENCES public.profiles(id),
  name             TEXT NOT NULL,
  short_name       TEXT,
  category         TEXT,
  logo_url         TEXT,
  address          TEXT,
  vat_number       TEXT,
  website          TEXT,
  pos_system       TEXT,
  nfc_hub_id       TEXT,
  subscription     TEXT DEFAULT 'starter',
  stripe_sub_id    TEXT,
  receipt_template JSONB,
  is_active        BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Receipts
CREATE TABLE public.receipts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  store_id        UUID REFERENCES public.stores(id),
  receipt_number  TEXT,
  merchant_name   TEXT NOT NULL,
  merchant_short  TEXT,
  merchant_logo   TEXT,
  address         TEXT,
  vat_number      TEXT,
  cashier_info    TEXT,
  subtotal        NUMERIC(10,2),
  discount        NUMERIC(10,2) DEFAULT 0,
  tax             NUMERIC(10,2) DEFAULT 0,
  total           NUMERIC(10,2) NOT NULL,
  currency        TEXT DEFAULT 'AED',
  line_items      JSONB,
  category        TEXT DEFAULT 'other',
  custom_label    TEXT,
  payment_method  TEXT,
  auth_code       TEXT,
  txn_id          TEXT,
  purchased_at    TIMESTAMPTZ NOT NULL,
  delivery_method TEXT,
  image_url       TEXT,
  raw_ocr_text    TEXT,
  is_business     BOOLEAN DEFAULT FALSE,
  tax_category    TEXT,
  warranty_at     TIMESTAMPTZ,
  metadata        JSONB,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_receipts_user_date ON public.receipts(user_id, purchased_at DESC);
CREATE INDEX idx_receipts_category  ON public.receipts(category);

-- Splits
CREATE TABLE public.splits (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id   UUID NOT NULL REFERENCES public.receipts(id) ON DELETE CASCADE,
  initiated_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.split_participants (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  split_id   UUID NOT NULL REFERENCES public.splits(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.profiles(id),
  amount     NUMERIC(10,2) NOT NULL,
  percentage NUMERIC(5,2),
  settled    BOOLEAN DEFAULT FALSE,
  settled_at TIMESTAMPTZ
);

-- NFC Sessions
CREATE TABLE public.nfc_sessions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hub_id         TEXT NOT NULL,
  store_id       UUID REFERENCES public.stores(id),
  receipt_data   JSONB NOT NULL,
  claimed_by     UUID REFERENCES public.profiles(id),
  claimed_at     TIMESTAMPTZ,
  expires_at     TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '5 minutes'),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Friends
CREATE TABLE public.friends (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES public.profiles(id),
  friend_id  UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- RLS Policies
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.splits            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.split_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_sessions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends           ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own profile"   ON public.profiles          FOR ALL USING (auth.uid() = id);
CREATE POLICY "own receipts"  ON public.receipts          FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own splits"    ON public.splits            FOR ALL USING (auth.uid() = initiated_by);
CREATE POLICY "own split_p"   ON public.split_participants FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own sessions"  ON public.nfc_sessions      FOR ALL USING (true);
CREATE POLICY "own friends"   ON public.friends           FOR ALL USING (auth.uid() = user_id);
