-- Add Wild West Junction without altering existing scores or permissions.
insert into public.casual_boards(id,level_id,layout_version,screw_count,active)
values ('western:layout-1:casual-1','western',1,216,true);
notify pgrst, 'reload schema';
