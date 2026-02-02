-- Fix get_subject_owner function to have proper search_path
CREATE OR REPLACE FUNCTION public.get_subject_owner(subject_uuid UUID)
RETURNS UUID AS $$
  SELECT user_id FROM public.subjects WHERE id = subject_uuid;
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;