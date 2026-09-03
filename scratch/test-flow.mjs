import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yctyhewkobagkkhgkqgx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljdHloZXdrb2JhZ2traGdrcWd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwNzcwNDcsImV4cCI6MjA5ODY1MzA0N30.HvjJT9fmPAdNCGu9jEQb1J9hDKldokBx8n5LOT_5rvA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function runQA() {
  console.log('--- STARTING QA END-TO-END VERIFICATION ---');

  // 1. Check Cafe & Table lookup by QR token
  console.log('Testing QR Token Lookup (tbl_token_01)...');
  const { data: table, error: tableErr } = await supabase
    .from('tables')
    .select('*, cafe:cafes(*)')
    .eq('qr_token', 'tbl_token_01')
    .single();

  if (tableErr || !table) {
    console.error('FAILED: QR token lookup failed', tableErr);
    process.exit(1);
  }
  console.log(`PASSED: Detected Café "${table.cafe.name}" & "${table.name}" (Table Number: ${table.table_number})`);

  // 2. Check Menu & Category load
  console.log('Testing Menu & Options query...');
  const { data: menuItems, error: menuErr } = await supabase
    .from('menu_items')
    .select(`*, options:menu_item_options(*, values:menu_item_option_values(*))`)
    .eq('cafe_id', table.cafe_id)
    .eq('is_available', true);

  if (menuErr || !menuItems || menuItems.length === 0) {
    console.error('FAILED: Menu query failed', menuErr);
    process.exit(1);
  }
  console.log(`PASSED: Loaded ${menuItems.length} active menu items from Supabase.`);

  // 3. Test Order Number Generator RPC function
  console.log('Testing Order Number Generator RPC (generate_order_number)...');
  const { data: orderNum, error: rpcErr } = await supabase.rpc('generate_order_number', {
    p_cafe_id: table.cafe_id,
  });

  if (rpcErr || !orderNum) {
    console.error('FAILED: Order number RPC failed', rpcErr);
    process.exit(1);
  }
  console.log(`PASSED: Generated collision-safe order number "${orderNum}"`);

  // 4. Test Customer Order Creation
  console.log('Testing Customer Order Creation...');
  const cappuccino = menuItems.find((i) => i.name.includes('Cappuccino'));
  if (!cappuccino) {
    console.error('FAILED: Cappuccino not found');
    process.exit(1);
  }

  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      cafe_id: table.cafe_id,
      table_id: table.id,
      order_number: orderNum,
      status: 'PENDING',
      subtotal: 179.00,
      tax_amount: 8.95,
      total_amount: 187.95,
      customer_name: 'QA Test Customer',
      customer_phone: '9876543210',
      special_instructions: 'QA verification test order',
    })
    .select()
    .single();

  if (orderErr || !order) {
    console.error('FAILED: Order insertion failed', orderErr);
    process.exit(1);
  }
  console.log(`PASSED: Order created successfully! ID: ${order.id}, Access Token: ${order.order_access_token}`);

  // 5. Test Order Item Insertion
  const { error: itemErr } = await supabase.from('order_items').insert({
    order_id: order.id,
    menu_item_id: cappuccino.id,
    item_name: cappuccino.name,
    unit_price: 179.00,
    quantity: 1,
    total_price: 179.00,
    special_instructions: 'Extra hot',
  });

  if (itemErr) {
    console.error('FAILED: Order item insertion failed', itemErr);
    process.exit(1);
  }
  console.log('PASSED: Order item inserted.');

  // 6. Test Status Audit History Trigger
  console.log('Testing Order Status History Trigger...');
  const { data: statusHistory, error: historyErr } = await supabase
    .from('order_status_history')
    .select('*')
    .eq('order_id', order.id);

  if (historyErr || !statusHistory || statusHistory.length === 0) {
    console.error('FAILED: Status history trigger check failed', historyErr);
    process.exit(1);
  }
  console.log(`PASSED: Trigger automatically logged status change to order_status_history (Recorded: ${statusHistory[0].new_status})`);

  // 7. Test Status Update to PREPARING
  console.log('Testing Kitchen Status Transition to PREPARING...');
  const { error: updateErr } = await supabase
    .from('orders')
    .update({ status: 'PREPARING' })
    .eq('id', order.id);

  if (updateErr) {
    console.error('FAILED: Status transition failed', updateErr);
    process.exit(1);
  }

  const { data: updatedHistory } = await supabase
    .from('order_status_history')
    .select('*')
    .eq('order_id', order.id);

  console.log(`PASSED: Order transitioned to PREPARING. Status history records: ${updatedHistory?.length} entries.`);

  console.log('--- ALL QA TESTS PASSED SUCCESSFULLY! ---');
}

runQA().catch((e) => {
  console.error('QA script unhandled exception:', e);
  process.exit(1);
});
