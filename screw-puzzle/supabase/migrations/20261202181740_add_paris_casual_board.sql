-- Add Paris After Dark without changing existing records or permissions.
insert into public.casual_boards(id,level_id,layout_version,screw_count,active)
values ('paris:layout-1:casual-1','paris',1,150,true);
notify pgrst, 'reload schema';
