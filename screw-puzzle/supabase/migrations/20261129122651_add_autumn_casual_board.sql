-- Add only the new immutable world/layout catalog entry. Existing scores,
-- cloud checkpoints, grants and policies remain untouched.
insert into public.casual_boards(id, level_id, layout_version, screw_count, active)
values ('autumn:layout-1:casual-1', 'autumn', 1, 180, true);
notify pgrst, 'reload schema';
