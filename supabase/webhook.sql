-- Trigger de notificación por email cuando se inserta un pre-registro
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.notify_preregistration_webhook()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $fn$
BEGIN
  PERFORM net.http_post(
    url := 'https://acewupwpibldjhhdsycm.supabase.co/functions/v1/notify-preregistration',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-webhook-secret', '<WEBHOOK_SECRET>'
    ),
    body := jsonb_build_object(
      'type', TG_OP,
      'table', TG_TABLE_NAME,
      'schema', TG_TABLE_SCHEMA,
      'record', row_to_json(NEW)
    )
  );
  RETURN NEW;
END;
$fn$;

DROP TRIGGER IF EXISTS on_preregistration_insert ON public.pre_registrations;
CREATE TRIGGER on_preregistration_insert
  AFTER INSERT ON public.pre_registrations
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_preregistration_webhook();
