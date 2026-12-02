-- Ensure order approval reserves stock across all duplicate product lines atomically.
create or replace function public.approve_commerce_order(p_order_id uuid, p_actor text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found then return 'not_found'; end if;
  if v_order.approval_status <> 'pending' then return 'already_reviewed'; end if;

  perform 1 from public.products p
    join public.order_items oi on oi.product_id=p.id
    where oi.order_id=p_order_id order by p.id for update of p;

  if exists (
    select 1 from (
      select oi.product_id, sum(oi.quantity)::integer as qty
      from public.order_items oi
      where oi.order_id=p_order_id and oi.product_id is not null
      group by oi.product_id
    ) requested
    join public.products p on p.id=requested.product_id
    where p.track_inventory and p.stock_quantity < requested.qty
  ) then return 'insufficient_stock'; end if;

  for v_item in
    select oi.product_id, sum(oi.quantity)::integer as qty
    from public.order_items oi
    join public.products p on p.id=oi.product_id
    where oi.order_id=p_order_id and p.track_inventory
    group by oi.product_id order by oi.product_id
  loop
    update public.products set stock_quantity=stock_quantity-v_item.qty, updated_at=now()
      where id=v_item.product_id;
  end loop;

  update public.orders set approval_status='approved', order_status='approved',
    approved_by=p_actor, approved_at=now(), updated_at=now() where id=p_order_id;
  insert into public.order_events(order_id,event_type,from_status,to_status,note,actor)
    values(p_order_id,'approve',v_order.order_status,'approved','Order approved and inventory reserved.',p_actor);
  return 'approved';
end;
$$;
revoke all on function public.approve_commerce_order(uuid,text) from public;
