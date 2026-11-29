-- Register Sakura Sanctuary without changing existing progress or permissions.
insert into public.casual_boards(id,level_id,layout_version,screw_count,active)
values ('sakura:layout-1:casual-1','sakura',1,216,true);
notify pgrst, 'reload schema';
