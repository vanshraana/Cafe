import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { PaymentMethod } from '@/types/database';
import { z } from 'zod';

// Input validation schema
const CreateOrderSchema = z.object({
  tableToken: z.string().min(1, 'Table token is required'),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  specialInstructions: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'UPI', 'CARD', 'ONLINE'] as const).default('CASH'),
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        quantity: z.number().int().positive(),
        specialInstructions: z.string().optional(),
        options: z
          .array(
            z.object({
              optionId: z.string().uuid(),
              valueId: z.string().uuid(),
            })
          )
          .optional()
          .default([]),
      })
    )
    .min(1, 'Cart cannot be empty'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validationResult = CreateOrderSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid order request',
          details: validationResult.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      tableToken,
      customerName,
      customerPhone,
      specialInstructions,
      paymentMethod,
      items,
    } = validationResult.data;

    const supabase = await createClient();

    // 1. Validate Table Token & Cafe Status
    const { data: table, error: tableError } = await supabase
      .from('tables')
      .select('id, cafe_id, table_number, is_active, cafe:cafes(*)')
      .eq('qr_token', tableToken)
      .single();

    if (tableError || !table || !table.is_active) {
      return NextResponse.json(
        { success: false, error: 'Invalid or inactive table QR code.' },
        { status: 400 }
      );
    }

    const rawCafe = table.cafe;
    const cafe = Array.isArray(rawCafe) ? rawCafe[0] : rawCafe;
    if (!cafe || !cafe.is_ordering_enabled) {
      return NextResponse.json(
        { success: false, error: 'Café ordering is currently disabled.' },
        { status: 400 }
      );
    }

    // 2. Fetch all referenced menu items and option values to recalculate prices server-side
    const menuItemIds = items.map((i) => i.menuItemId);
    const { data: dbMenuItems, error: menuItemsError } = await supabase
      .from('menu_items')
      .select(`
        id,
        name,
        price,
        is_available,
        options:menu_item_options(
          id,
          name,
          values:menu_item_option_values(*)
        )
      `)
      .in('id', menuItemIds)
      .eq('cafe_id', cafe.id);

    if (menuItemsError || !dbMenuItems) {
      return NextResponse.json(
        { success: false, error: 'Error validating menu items.' },
        { status: 500 }
      );
    }

    const dbMenuItemMap = new Map(dbMenuItems.map((item) => [item.id, item]));

    // 3. Recalculate Subtotal & Verify Availability
    let calculatedSubtotal = 0;
    const validatedOrderItems = [];

    for (const itemPayload of items) {
      const dbItem = dbMenuItemMap.get(itemPayload.menuItemId);

      if (!dbItem) {
        return NextResponse.json(
          { success: false, error: `Menu item not found.` },
          { status: 400 }
        );
      }

      if (!dbItem.is_available) {
        return NextResponse.json(
          { success: false, error: `"${dbItem.name}" is currently sold out.` },
          { status: 400 }
        );
      }

      let itemUnitPrice = Number(dbItem.price);
      const itemValidatedOptions = [];

      if (itemPayload.options && itemPayload.options.length > 0) {
        // Map available option values for this menu item
        const optionMap = new Map();
        dbItem.options?.forEach((opt) => {
          opt.values?.forEach((val) => {
            optionMap.set(val.id, { optionName: opt.name, value: val });
          });
        });

        for (const optSel of itemPayload.options) {
          const found = optionMap.get(optSel.valueId);
          if (found && found.value.is_available) {
            const priceMod = Number(found.value.price_modifier);
            itemUnitPrice += priceMod;
            itemValidatedOptions.push({
              optionName: found.optionName,
              optionValueName: found.value.name,
              priceModifier: priceMod,
            });
          }
        }
      }

      const itemTotalPrice = itemUnitPrice * itemPayload.quantity;
      calculatedSubtotal += itemTotalPrice;

      validatedOrderItems.push({
        menuItemId: dbItem.id,
        itemName: dbItem.name,
        unitPrice: itemUnitPrice,
        quantity: itemPayload.quantity,
        totalPrice: itemTotalPrice,
        specialInstructions: itemPayload.specialInstructions || null,
        options: itemValidatedOptions,
      });
    }

    // 4. Calculate Tax & Grand Total
    const taxRate = Number(cafe.tax_rate) || 5.0;
    const calculatedTaxAmount = (calculatedSubtotal * taxRate) / 100;
    const calculatedTotalAmount = calculatedSubtotal + calculatedTaxAmount;

    // 5. Generate Human Readable Order Number via DB Function
    const { data: orderNumberData, error: orderNumError } = await supabase.rpc(
      'generate_order_number',
      { p_cafe_id: cafe.id }
    );

    const orderNumber = orderNumberData || `A${Math.floor(100 + Math.random() * 900)}`;

    // 6. Create Order Record
    const { data: createdOrder, error: insertOrderError } = await supabase
      .from('orders')
      .insert({
        cafe_id: cafe.id,
        table_id: table.id,
        order_number: orderNumber,
        status: 'PENDING',
        subtotal: calculatedSubtotal,
        tax_amount: calculatedTaxAmount,
        total_amount: calculatedTotalAmount,
        customer_name: customerName || null,
        customer_phone: customerPhone || null,
        special_instructions: specialInstructions || null,
      })
      .select('id, order_number, order_access_token, status')
      .single();

    if (insertOrderError || !createdOrder) {
      console.error('Error inserting order:', insertOrderError);
      return NextResponse.json(
        { success: false, error: 'Failed to create order record.' },
        { status: 500 }
      );
    }

    // 7. Insert Order Items & Item Options
    for (const vItem of validatedOrderItems) {
      const { data: createdOrderItem, error: itemInsertErr } = await supabase
        .from('order_items')
        .insert({
          order_id: createdOrder.id,
          menu_item_id: vItem.menuItemId,
          item_name: vItem.itemName,
          unit_price: vItem.unitPrice,
          quantity: vItem.quantity,
          total_price: vItem.totalPrice,
          special_instructions: vItem.specialInstructions,
        })
        .select('id')
        .single();

      if (itemInsertErr || !createdOrderItem) {
        console.error('Error inserting order item:', itemInsertErr);
        continue;
      }

      // Insert Selected Options
      if (vItem.options.length > 0) {
        const optionRows = vItem.options.map((opt) => ({
          order_item_id: createdOrderItem.id,
          option_name: opt.optionName,
          option_value_name: opt.optionValueName,
          price_modifier: opt.priceModifier,
        }));

        await supabase.from('order_item_options').insert(optionRows);
      }
    }

    // 8. Create Payment Record
    await supabase.from('payments').insert({
      cafe_id: cafe.id,
      order_id: createdOrder.id,
      payment_method: paymentMethod as PaymentMethod,
      status: paymentMethod === 'CASH' ? 'PENDING' : 'PENDING',
      amount: calculatedTotalAmount,
    });

    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      orderNumber: createdOrder.order_number,
      orderAccessToken: createdOrder.order_access_token,
      status: createdOrder.status,
    });
  } catch (err: unknown) {
    console.error('Order creation error:', err);
    return NextResponse.json(
      { success: false, error: 'Server error creating order.' },
      { status: 500 }
    );
  }
}
