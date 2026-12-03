CREATE TABLE public.platform_announcements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
 message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 1 AND 2000),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.platform_announcements TO authenticated;
GRANT ALL ON public.platform_announcements TO service_role;
ALTER TABLE public.platform_announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in users read platform announcements" ON public.platform_announcements FOR SELECT TO authenticated USING (true);
CREATE TABLE public.notification_read_state (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
 last_read_at timestamptz NOT NULL DEFAULT '1970-01-01T00:00:00Z'
);
GRANT SELECT, INSERT, UPDATE ON public.notification_read_state TO authenticated;
GRANT ALL ON public.notification_read_state TO service_role;
ALTER TABLE public.notification_read_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own notification state" ON public.notification_read_state FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users create own notification state" ON public.notification_read_state FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own notification state" ON public.notification_read_state FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE INDEX platform_announcements_created_at_idx ON public.platform_announcements (created_at DESC);