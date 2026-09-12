const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/)?.[1]?.trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/)?.[1]?.trim();

const supabase = createClient(url, key);

const CAFE_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

// Detailed Categories & Items dataset from House of Oldmates menu
const menuData = [
  {
    category: 'Noodles & Rice',
    description: 'Flavorful Asian noodles and freshly tossed aromatic rice bowls',
    display_order: 1,
    items: [
      {
        name: 'Veg Noodles',
        description: 'Classic wok-tossed noodles with fresh veggies & garlic',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Veg Fried Rice',
        description: 'Fragrant basmati rice tossed with finely chopped garden vegetables',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Chilli Garlic Noodles',
        description: 'Spicy noodles infused with fiery chillies and roasted garlic',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Burnt Garlic Fried Rice',
        description: 'Smoky fried rice featuring golden burnt garlic bits and spring onions',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Wok Tok Hakka Noodles (Kids Special)',
        description: 'Mildly spiced, delicious Hakka style noodles crafted for kids',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Mushroom Garlic Masala Noodles',
        description: 'Noodles tossed with sauteed button mushrooms and savory garlic masala',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Butter Garlic Noodles',
        description: 'Rich buttery noodles tossed in aromatic garlic herbs',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Singapore Noodles',
        description: 'Thin vermicelli-style noodles with curry spices and crunchy bell peppers',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Schezwan Noodles',
        description: 'Hot & tangy noodles cooked in authentic Schezwan sauce',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Schezwan Rice',
        description: 'Spicy wok fried rice tossed in fiery Schezwan seasoning',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Steam Rice',
        description: 'Fluffy, steamed long-grain basmati rice',
        price: 129,
        image_url: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Pan Fried Noodles (With Cheese Chilly & Manchurian)',
        description: 'Crispy fried noodles topped with creamy cheese chilly & rich manchurian sauce',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Triple Schezwan Rice',
        description: 'Rice + noodles + manchurian gravy served in a massive sizzler bowl',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Plain Rice',
        description: 'Simple and aromatic steamed white rice',
        price: 129,
        image_url: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Jeera Rice',
        description: 'Basmati rice tempered with roasted cumin seeds & ghee',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
    ],
  },
  {
    category: 'Walk Talk',
    description: 'Indo-Chinese gravies & dry starters made to perfection',
    display_order: 2,
    items: [
      {
        name: 'Manchurian',
        description: 'Crispy veg dumplings tossed in savory garlic soy sauce',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Preparation Style',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Dry', price_modifier: 0, is_default: true },
              { name: 'Gravy', price_modifier: 10, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Chilli Paneer',
        description: 'Cottage cheese cubes cooked with capsicum, onion and green chillies',
        price: 239,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Preparation Style',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Dry', price_modifier: 0, is_default: true },
              { name: 'Gravy', price_modifier: 10, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Veg Chilli Chicken Gravy',
        description: 'Mock chicken chunks tossed in spicy Indo-Chinese gravy',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Fresh Veggies in Black Pepper Sauce',
        description: 'Garden fresh vegetables stir-fried in aromatic black pepper glaze',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
    ],
  },
  {
    category: 'In House of Momos',
    description: 'Signature hand-crafted chargrilled, kurkure and steamed momos',
    display_order: 3,
    items: [
      {
        name: 'Smoked Chargrilled Tandoori / Afghani Momos',
        description: 'Tender momos marinated in rich tandoori/afghani spices & smoked in clay oven',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Stuffing Selection',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Veg Masala', price_modifier: 0, is_default: true },
              { name: 'Cream Cheese Paneer', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Kurkure Cum Fried Momos',
        description: 'Ultra crunchy coated momos fried to golden perfection',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Stuffing Selection',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Veg Masala', price_modifier: 0, is_default: true },
              { name: 'Cream Cheese Paneer', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Steamed Juicy Momos',
        description: 'Classic soft steamed momos filled with seasoned veggies or paneer',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Stuffing Selection',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Veg Masala', price_modifier: 0, is_default: true },
              { name: 'Cream Cheese Paneer', price_modifier: 10, is_default: false },
            ],
          },
        ],
      },
    ],
  },
  {
    category: 'In House Favourite Momos',
    description: 'Chef special gourmet sauce-loaded and fusion momos',
    display_order: 4,
    items: [
      {
        name: 'Peri Peri Momos',
        description: 'Crispy momos tossed in spicy African Peri Peri seasoning',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Tandoori Masala Momos Gravy',
        description: 'Momos simmered in rich tandoori tikka gravy with butter',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Creamy Black Pepper Momos',
        description: 'Juicy momos coated in decadent cream and cracked black pepper sauce',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Jhol Momos',
        description: 'Authentic Nepalese style momos served in tangy spiced broth',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Khotey Momos',
        description: 'Pan-seared momos with half crisp, half soft texture',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Momos in Veg Butter Chicken Sauce',
        description: 'Fusion delight: fried momos drenched in velvety makhani sauce',
        price: 209,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Fusion Wraps',
    description: 'Cheesy burritos and fluffy bao rolls packed with flavor',
    display_order: 5,
    items: [
      {
        name: 'Tex Mex Cheese Burrito Wrap',
        description: 'Loaded Mexican burrito stuffed with beans, salsa, jalapeños and melted cheese',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Paneer Tikka Bao',
        description: 'Soft steamed Asian bao stuffed with tandoori paneer tikka and mint mayo',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Fusion Hand Rolled Sushi',
    description: 'Artisanal vegetarian sushi rolls with gourmet toppings',
    display_order: 6,
    items: [
      {
        name: 'Paneer Tikka Asparagus Mango Sushi',
        description: 'Tandoori spiced paneer tikka & asparagus sushi topped with fresh mango salsa',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Cucumber and Avocado Temptation',
        description: 'Crisp cucumber, creamy avocado & toasted sesame hand-rolled sushi',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
    ],
  },
  {
    category: 'Pasta La Vista',
    description: 'Authentic Italian pastas crafted with fresh sauces and herbs',
    display_order: 7,
    items: [
      {
        name: 'Cilantro & Mushroom in Cheese Sauce',
        description: 'Creamy pasta loaded with button mushrooms and fresh cilantro infusion',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281288?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Fresh Veggie Alfredo',
        description: 'Classic creamy white sauce penne cooked with broccoli, zucchini & parmesan',
        price: 209,
        image_url: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Mac & Cheese Baked (Kids Special)',
        description: 'Gooey baked macaroni loaded with cheddar & mozzarella cheese blend',
        price: 269,
        image_url: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Spicy Arrabbiata',
        description: 'Fiery Italian red tomato sauce pasta infused with garlic and red chilli flakes',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Sugo Rossa Mix Sauce',
        description: 'The best of both worlds: creamy white sauce blended with tangy red tomato sauce',
        price: 209,
        image_url: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Penne Vodka Infused',
        description: 'Gourmet pink sauce pasta with rich cream and tomato reduction',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281288?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Creamy Peri Peri Sauce Pasta',
        description: 'Spicy & tangy Peri Peri flavored cream sauce penne pasta',
        price: 219,
        image_url: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Penne in Butterchicken Sauce Veg',
        description: 'Desi fusion pasta cooked in creamy makhani gravy',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Spaghetti Aglio Olio',
        description: 'Classic spaghetti tossed with extra virgin olive oil, garlic, chilli flakes & parsley',
        price: 289,
        image_url: 'https://images.unsplash.com/photo-1555949258-eb67b280c057?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Barbaresca Pasta',
        description: 'Special Italian herb red sauce pasta topped with olives',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
    ],
  },
  {
    category: 'Wood Fired Pizza 12" (L)',
    description: '12-inch hand-stretched wood-fired pizzas baked to crispy perfection',
    display_order: 8,
    items: [
      {
        name: 'Good Old Margherita',
        description: 'Whoever said old school wasnt cool? Mozzarella & Bocconcini cheese along with tomato herb sauce creating magic in every bite',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Chipotle Style Vegan Pizza',
        description: 'Baby corn, american corn, olive & mushroom on smoky chipotle sauce base',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Makhani Paneer Pizza',
        description: 'Char grilled paneer tikka with capsicums and onions covered in luscious makhani sauce topped with the zing of red chillie',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Paneer Tikka Pizza',
        description: 'Paneer grilled tender in home spices with the savory flavor of pickled green chillies, onions and finely sliced capsicum',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Exotic Farm Fresh Pizza',
        description: 'Loaded with handpicked farmer fresh exotic veggies & melted mozzarella',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Veg Butter Chicken Pizza',
        description: 'Mock veg meat covered on the bed of buttery creamy sauce with mozzarella cheese',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Shakes & Coffee',
    description: 'Thick creamy shakes, cold coffees, and affogato desserts',
    display_order: 9,
    items: [
      {
        name: 'German Chocolate Shake',
        description: 'Rich dark chocolate shake topped with whipped cream and cocoa shavings',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 50, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Tiramisu Shake',
        description: 'Espresso infused thick milk shake layered with cocoa and vanilla',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 40, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Blueberry Blast Shake',
        description: 'Refreshingly sweet wild blueberry puree blended with ice cream',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1553787499-6f9133860278?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Nutella Ferrero Rocher Shake',
        description: 'Decadent shake blended with Nutella and crunchy Ferrero Rocher',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 50, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Strawberry Shortcake Shake',
        description: 'Real strawberry reduction blended with cake crumbles and milk',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Unicorn Bubblegum Shake',
        description: 'Playful pink & blue cotton candy bubblegum shake',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 40, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Oreo Chocolate Cream Shake',
        description: 'Classic thick shake packed with crushed Oreo cookies',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Rich Kitkat Shake',
        description: 'Creamy chocolate shake blended with crispy KitKat bars',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Vanilla Almond Shake',
        description: 'Smooth Madagascar vanilla shake topped with toasted almond flakes',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 40, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Rocky Road Brownie Shake',
        description: 'Fudgy brownie pieces blended with chocolate sauce & mini marshmallows',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: '350ml', price_modifier: 0, is_default: true },
              { name: '500ml', price_modifier: 30, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Cold Coffee',
        description: 'Classic creamy blended cold coffee',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Davidoff Nutella Coffee',
        description: 'Premium Davidoff espresso blended with rich Nutella',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Hazelnut / Caramel Affogato',
        description: 'Scoop of vanilla ice cream drowned in hot espresso shot with syrup choice',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1592663527359-cf6642f54cff?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
    ],
  },
  {
    category: 'Refreshing Coolers',
    description: 'Chilled fruit mocktails, sparkling lemonades and iced margaritas',
    display_order: 10,
    items: [
      {
        name: 'Butterfly Pea Flower Lemonade',
        description: 'Color-changing magical blue pea tea lemonade with citrus notes',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Format',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Glass', price_modifier: 0, is_default: true },
              { name: 'Pitcher', price_modifier: 170, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Holiday Punch Sangria',
        description: 'Non-alcoholic sparkling sangria infused with fresh assorted fruits',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Format',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Glass', price_modifier: 0, is_default: true },
              { name: 'Pitcher', price_modifier: 170, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Fresh Watermelon Cooler',
        description: 'Freshly muddled sweet watermelon juice over crushed ice',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Serving Format',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Glass', price_modifier: 0, is_default: true },
              { name: 'Pitcher', price_modifier: 170, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Frozen Mango Margarita',
        description: 'Blended mango slushie served with salted rim',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Frozen Jamun Margarita',
        description: 'Tangy Indian black plum frozen margarita with black salt',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Passion Fruit Iceberg',
        description: 'Chilled tropical passion fruit cooler served over shaved ice',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Blood Orange & Kaffir Lime',
        description: 'Zesty blood orange syrup muddled with fragrant kaffir lime leaves',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Format',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Glass', price_modifier: 0, is_default: true },
              { name: 'Pitcher', price_modifier: 170, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Mint Mojito',
        description: 'Refreshing classic mint & lime soda muddled with ice',
        price: 129,
        image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Serving Format',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Glass', price_modifier: 0, is_default: true },
              { name: 'Pitcher', price_modifier: 170, is_default: false },
            ],
          },
          {
            name: 'Flavor Choice',
            is_required: false,
            min_selections: 0,
            max_selections: 1,
            values: [
              { name: 'Classic Mint', price_modifier: 0, is_default: true },
              { name: 'Blueberry', price_modifier: 20, is_default: false },
              { name: 'Strawberry', price_modifier: 20, is_default: false },
              { name: 'Mango', price_modifier: 20, is_default: false },
              { name: 'Ginger Masala Lime', price_modifier: 20, is_default: false },
              { name: 'Watermelon', price_modifier: 20, is_default: false },
            ],
          },
        ],
      },
    ],
  },
  {
    category: 'Tandoori Charged Grilled',
    description: 'Clay-oven roasted cottage cheese, broccoli and mushroom tandoori starters',
    display_order: 11,
    items: [
      {
        name: 'Malai Broccoli',
        description: 'Broccoli florets marinated in rich cream, cashew paste & cardamom, grilled in clay oven',
        price: 269,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Paneer Tikka',
        description: 'Classic marinated paneer cubes chargrilled with onions & capsicum',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Masala Paneer Tikka™',
        description: 'Spicy house secret masala coated paneer tikka chargrilled',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Makhmali Paneer Tikka',
        description: 'Silky smooth cream cheese marinated paneer cooked to perfection',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Saffron Paneer Tikka',
        description: 'Exotic saffron infused aromatic paneer tikka',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Peri Peri Paneer Tikka™',
        description: 'Fiery Peri Peri spice rubbed cottage cheese tikka',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Paneer Haryali Tikka',
        description: 'Paneer marinated in fresh mint, coriander & green chilli chutney paste',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Afghani Paneer Tikka',
        description: 'Creamy, cashew nut and white pepper marinated grilled paneer',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Garlic Paneer Tikka™',
        description: 'Tandoori paneer loaded with roasted garlic infusion',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Mushroom Masala Tikka',
        description: 'Button mushrooms marinated in Punjabi tikka spices and roasted',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Mushroom Malai Tikka™',
        description: 'Creamy Malai marinated mushroom chargrilled over live charcoal',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Tandoori Mushroom Tikka',
        description: 'Traditional red tandoori spiced roasted button mushrooms',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Garlic Mushroom Tikka',
        description: 'Garlic roasted juicy mushrooms with tandoori spices',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
    ],
  },
  {
    category: 'Crisped Rolls & Wraps',
    description: 'Rumali roti & butter naan stuffed rolls packed with tikka and sauces',
    display_order: 12,
    items: [
      {
        name: 'Rumali Chaap Roll',
        description: 'Soft thin rumali roti wrapped around your choice of succulent soya chaap tikka',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Roll', price_modifier: 0, is_default: true },
              { name: 'Full Roll', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Rumali Paneer Tikka Roll',
        description: 'Rumali roti stuffed with chargrilled paneer tikka, mint mayo & fresh onions',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Roll', price_modifier: 0, is_default: true },
              { name: 'Full Roll', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Rumali Mushroom Roll',
        description: 'Rumali wrap filled with garlic tandoori mushroom tikka & tangy sauces',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Roll', price_modifier: 0, is_default: true },
              { name: 'Full Roll', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Paneer Tikka Butter Naan Rolled Wrap',
        description: 'Fluffy tandoori butter naan stuffed with paneer tikka and melted cheese',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Chaap Tikka Butter Naan Rolled Wrap',
        description: 'Tandoori naan rolled around malai or masala soya chaap',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Mushroom Tikka Butter Naan Rolled Wrap',
        description: 'Butter naan wrap rolled with juicy tandoori mushroom tikka',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Veg Butter Chicken Naan Rolled Wrap',
        description: 'Decadent butter naan wrap stuffed with mock veg chicken in rich makhani sauce',
        price: 249,
        image_url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Chaap Delights',
    description: 'Authentic protein-packed soya chaap starters grilled over live coals',
    display_order: 13,
    items: [
      {
        name: 'Malai Chaap Tikka',
        description: 'Rich cashew and cream marinated soya chaap grilled over coals',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Afghani Chaap Tikka™',
        description: 'Creamy white pepper and butter marinated succulent chaap',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Tandoori Chaap Tikka',
        description: 'Classic red tandoori spiced soya chaap chargrilled in tandoor',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 130, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Garlic Chaap Tikka™',
        description: 'Garlic infused red tandoori soya chaap tikka',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Veg Chicken Tikka',
        description: 'Mock chicken plant-based protein tikka tossed in traditional spices',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Veg Lemon Chicken Tikka™',
        description: 'Zesty lemon and coriander marinated mock chicken tikka',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Veg Masala Leg Piece',
        description: 'Plant-based mock drumstick leg piece chargrilled in spicy tandoori masala',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Fresh Mint Chaap Tikka',
        description: 'Mint & pudina chutney paste rubbed soya chaap roasted over coals',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Black Pepper Chaap Tikka',
        description: 'Spicy black pepper & butter glazed tandoori soya chaap',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Achari Chaap Tikka',
        description: 'Tangy Indian pickle spiced soya chaap chargrilled',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
    ],
  },
  {
    category: 'Big Fat Burgers',
    description: 'Juicy gourmet artisan burgers with melted cheese and potato chips',
    display_order: 14,
    items: [
      {
        name: 'Tex Mex Mushroom Grilled Burger',
        description: 'With caramelised onions, cheese slice, pickle and marinated mushroom',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Grilled Peri Peri Paneer Burger',
        description: 'Spicy peri peri paneer slab grilled with lettuce & house dressing',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'BBQ Beach Side Burger',
        description: 'With citrusy mayo bbq sauce masala Patty topper with chargrilled mushroom',
        price: 159,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Cheese Bomb Burger',
        description: 'Loaded with goodness of melted liquid cheese & crispy veg patty',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Paneer Tikka Burger',
        description: 'Chargrilled paneer tikka patty infused with mint sauce in toasted brioche bun',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Cheese Grilled Burger Jr',
        description: 'Kid-friendly junior burger with double cheese slice & soft potato bun',
        price: 79,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: '3 Mini Burger Sliders',
        description: 'Trio of mini gourmet sliders: Paneer, Veggie & Mushroom',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Sandwiches (With Chips & Dips)',
    description: 'Freshly grilled gourmet sandwiches served with crisp chips & signature dips',
    display_order: 15,
    items: [
      {
        name: 'Coleslaw Veg Sandwich',
        description: 'Chilled creamy veg coleslaw layered in toasted bread',
        price: 99,
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Creamy Mushroom Cheese Melt Sandwich',
        description: 'Sautéed garlic mushrooms melted with mozzarella and cheddar cheese',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Tandoori Paneer Tikka Sandwich',
        description: 'Smoky tandoori paneer tikka diced with capsicum & mint mayo',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Cream Cheese Melt Veggie Sandwich',
        description: 'Garden veggies smothered in velvety cream cheese',
        price: 129,
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Masala Veggie Sandwich with Extra Cheese',
        description: 'Street-style spiced potato veggie filling with double melted cheese',
        price: 139,
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Veg Butter Chicken Sandwich',
        description: 'Mock chicken in rich butter chicken gravy stuffed in grilled bread',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Ice Cream Sundaes',
    description: 'Decadent chocolate brownie sundaes & giant ice cream bowl delights',
    display_order: 16,
    items: [
      {
        name: 'Caramel Nut Brownie Sundae',
        description: 'Molten chocolate brownie served with a scoop of vanilla ice-cream and topped with chocolate ganache',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Red Velvet Brownie Sundae',
        description: 'Red velvet brownie served in a skillet with vanilla & strawberry ice cream',
        price: 209,
        image_url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Death by Chocolate',
        description: 'An ultimate decadent chocolate treat to all the chocolate fans',
        price: 209,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Tropical Heaven Sundae',
        description: 'The show stopper! Come try this delight with strawberry, blueberry, mango ice cream topped with fruits',
        price: 209,
        image_url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Massive Sundae Bowl',
        description: 'It is massive and massively delicious! Serves 5-6 people with 6 ice cream scoops, brownies, nuts & hot fudge',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'French Crepes',
    description: 'Thin French roll-up crepes layered with mascarpone, fruit & Nutella',
    display_order: 17,
    items: [
      {
        name: 'Mix Berry Cream Cheese Crepe',
        description: 'Filled with mixed berries and topped with cream cheese frosting',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Tiramisu Crepe',
        description: 'Thin french crepes brushed with espresso, layered with tiramisu cocoa and mascarpone cream',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Black Forest Hazelnut Crepe',
        description: 'Heavenly combination of nutella and frozen cherry topped with cream cheese frosting',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Classic Banana Nutella Crepe',
        description: 'Roll-ups filled with fresh sliced banana and hazelnut Nutella spread',
        price: 229,
        image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
    ],
  },
  {
    category: 'Main Course',
    description: 'Rich North Indian curries, paneer delicacies, and savory chaap gravies',
    display_order: 18,
    items: [
      {
        name: 'Dal Makhani (ITC)',
        description: 'Slow cooked black lentils simmered overnight with butter & cream',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 90, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Bhuna Paneer Masala',
        description: 'Paneer roasted with roasted onions, tomatoes & ground aromatic spices',
        price: 279,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Paneer Tikka Masala™',
        description: 'Chargrilled paneer tikka simmered in spicy onion tomato gravy',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 100, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Shahi Paneer',
        description: 'Cottage cheese in rich cashew, cream and tomato royal gravy',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 100, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Paneer Lababdar™',
        description: 'Grated and cubed paneer in rich gravy finished with kasuri methi & butter',
        price: 289,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Kadhai Paneer',
        description: 'Paneer cooked with bell peppers, onions and crushed kadhai spices',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 100, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Chaap Tikka Masala™',
        description: 'Tandoori chaap pieces cooked in spiced tomato masala gravy',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 100, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Paneer Makhani',
        description: 'Soft paneer in luscious smooth buttery tomato gravy',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 100, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Chaap Makhani™',
        description: 'Tender soya chaap in smooth rich makhani gravy',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'House Special Chaap',
        description: 'Chef signature secret spiced special soya chaap gravy',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Kadhai Chaap',
        description: 'Soya chaap tossed with crunchy capsicum & kadhai masala',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Butter Chicken Veg (Veg Preparations)',
        description: 'Authentic Delhi style butter chicken gravy made with plant-based mock meat',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Spicy Butter Chicken Veg',
        description: 'Extra spicy rendition of vegetarian butter chicken gravy',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Kadhai Chicken (Veg)',
        description: 'Plant-based mock chicken cooked in bell pepper kadhai masala gravy',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Veg Mutton Gravy',
        description: 'Rich dark rogan josh style gravy with plant-based mock mutton',
        price: 289,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Tawa Masala Chaap',
        description: 'Street-style tawa roasted soya chaap in spicy semi-dry gravy',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Mushroom Korma',
        description: 'Button mushrooms simmered in aromatic royal cashew korma gravy',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 120, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Yellow Dal Fry',
        description: 'Tempered yellow arhar dal with garlic, cumin, ghee and fresh coriander',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Tawa Masala Mushroom',
        description: 'Button mushrooms cooked on tawa with onions & green chillies',
        price: 169,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Paneer Butter Masala™',
        description: 'Classic velvety tomato & butter gravy loaded with soft paneer',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Malai Kofta (White Gravy)™',
        description: 'Melt-in-mouth cottage cheese koftas in smooth white cashew gravy',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Saagwani Palak Paneer',
        description: 'Paneer cubes cooked in slow simmered fresh spinach puree with garlic ghee tadka',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Chaap Rogan Josh',
        description: 'Kashmiri style spicy red rogan josh gravy with tender soya chaap',
        price: 179,
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
      {
        name: 'Masala Paneer Bhurji',
        description: 'Scrambled cottage cheese tossed with onion, tomato & green chillies',
        price: 189,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
        options: [
          {
            name: 'Portion Size',
            is_required: true,
            min_selections: 1,
            max_selections: 1,
            values: [
              { name: 'Half Portion', price_modifier: 0, is_default: true },
              { name: 'Full Portion', price_modifier: 110, is_default: false },
            ],
          },
        ],
      },
    ],
  },
  {
    category: 'Indian Breads',
    description: 'Freshly baked tandoori naans, parathas, and rotis',
    display_order: 19,
    items: [
      {
        name: 'Butter Naan',
        description: 'Traditional refined flour bread baked in clay tandoor and brushed with butter',
        price: 59,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Cheese Garlic Naan',
        description: 'Clay-oven naan stuffed with melted cheese and coated with roasted garlic',
        price: 99,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Loaded Chilly Garlic Naan',
        description: 'Naan topped generously with green chillies, garlic and butter',
        price: 89,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Garlic Naan',
        description: 'Tandoori naan coated with fragrant minced garlic & coriander butter',
        price: 79,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Stuffed Naan',
        description: 'Naan stuffed with spiced potato and paneer mash',
        price: 79,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Loaded Paneer Naan',
        description: 'Naan stuffed generously with spiced grated paneer filling',
        price: 109,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Garlic Paratha',
        description: 'Multi-layered wheat paratha flavored with garlic butter',
        price: 49,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Hari Mirch Paratha',
        description: 'Crispy layered paratha stuffed with spicy green chillies',
        price: 49,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Laccha Paratha',
        description: 'Classic flaky multi-layered tandoori whole wheat paratha',
        price: 49,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Pudina Paratha',
        description: 'Layered wheat paratha dusted with dried mint leaves',
        price: 59,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Tandoori Roti',
        description: 'Whole wheat flatbread baked crisp in clay oven',
        price: 16,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
      {
        name: 'Butter Roti',
        description: 'Whole wheat tandoori roti brushed with fresh butter',
        price: 18,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Aloo Pyaz Paratha',
        description: 'Whole wheat paratha stuffed with spicy potato and chopped onion',
        price: 79,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: true,
      },
      {
        name: 'Rumali Roti',
        description: 'Ultra thin, soft handkerchief-style Indian bread',
        price: 19,
        image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        is_veg: true,
        is_bestseller: false,
      },
    ],
  },
];

async function seed() {
  console.log('--- SIGNING IN AS ADMIN ---');
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: 'admin@oldmate.com',
    password: 'Password@123',
  });
  if (authErr || !authData.user) {
    console.error('Failed to sign in as admin:', authErr);
    return;
  }
  console.log('Signed in as admin:', authData.user.email);

  console.log('--- STARTING CLEANUP AND RE-SEEDING ---');

  // 1. Delete order item options, order items, order status history, payments, and orders for this cafe
  const { data: cafeOrders } = await supabase
    .from('orders')
    .select('id')
    .eq('cafe_id', CAFE_ID);

  const orderIds = (cafeOrders || []).map((o) => o.id);
  console.log(`Found ${orderIds.length} existing orders to delete...`);

  if (orderIds.length > 0) {
    try {
      const { data: items } = await supabase.from('order_items').select('id').in('order_id', orderIds);
      const itemIds = (items || []).map(i => i.id);
      if (itemIds.length > 0) {
        await supabase.from('order_item_options').delete().in('order_item_id', itemIds);
      }
    } catch (e) {
      console.log('Note on order_item_options cleanup:', e.message);
    }

    const { error: oiErr } = await supabase.from('order_items').delete().in('order_id', orderIds);
    if (oiErr) console.error('Error deleting order_items:', oiErr);

    const { error: oshErr } = await supabase.from('order_status_history').delete().in('order_id', orderIds);
    if (oshErr) console.error('Error deleting order_status_history:', oshErr);

    const { error: pErr } = await supabase.from('payments').delete().in('order_id', orderIds);
    if (pErr) console.error('Error deleting payments:', pErr);

    const { error: oErr } = await supabase.from('orders').delete().eq('cafe_id', CAFE_ID);
    if (oErr) console.error('Error deleting orders:', oErr);
    else console.log('Successfully deleted all old orders!');
  }

  // 2. Delete menu options, values, menu items, and categories
  const { data: existingItems } = await supabase
    .from('menu_items')
    .select('id')
    .eq('cafe_id', CAFE_ID);

  const itemIds = (existingItems || []).map((i) => i.id);
  console.log(`Found ${itemIds.length} existing menu items to delete...`);

  if (itemIds.length > 0) {
    try {
      const { data: existingOpts } = await supabase.from('menu_item_options').select('id').in('menu_item_id', itemIds);
      const optIds = (existingOpts || []).map(o => o.id);
      if (optIds.length > 0) {
        await supabase.from('menu_item_option_values').delete().in('option_id', optIds);
        await supabase.from('menu_item_options').delete().in('menu_item_id', itemIds);
      }
    } catch (e) {
      console.log('Note on options cleanup:', e.message);
    }

    const { error: miErr } = await supabase.from('menu_items').delete().eq('cafe_id', CAFE_ID);
    if (miErr) console.error('Error deleting menu_items:', miErr);
    else console.log('Successfully deleted old menu items!');
  }

  const { error: catErr } = await supabase.from('categories').delete().eq('cafe_id', CAFE_ID);
  if (catErr) console.error('Error deleting categories:', catErr);
  else console.log('Successfully deleted old categories!');

  // 3. Insert new categories and items
  console.log('--- INSERTING NEW HOUSE OF OLDMATES MENU DATA ---');
  let categoryIndex = 0;

  for (const catData of menuData) {
    categoryIndex++;
    console.log(`Inserting category ${categoryIndex}/${menuData.length}: "${catData.category}"`);

    const { data: catRecord, error: catInsErr } = await supabase
      .from('categories')
      .insert({
        cafe_id: CAFE_ID,
        name: catData.category,
        description: catData.description,
        display_order: catData.display_order,
        is_active: true,
      })
      .select()
      .single();

    if (catInsErr || !catRecord) {
      console.error(`Failed to insert category "${catData.category}":`, catInsErr);
      continue;
    }

    let itemDisplayOrder = 0;
    for (const item of catData.items) {
      itemDisplayOrder++;

      const { data: itemRecord, error: itemInsErr } = await supabase
        .from('menu_items')
        .insert({
          cafe_id: CAFE_ID,
          category_id: catRecord.id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          is_veg: item.is_veg,
          is_bestseller: item.is_bestseller,
          is_available: true,
          display_order: itemDisplayOrder,
        })
        .select()
        .single();

      if (itemInsErr || !itemRecord) {
        console.error(`Failed to insert item "${item.name}":`, itemInsErr);
        continue;
      }

      // Insert options if item has options
      if (item.options && item.options.length > 0) {
        let optOrder = 0;
        for (const opt of item.options) {
          optOrder++;
          const { data: optRecord, error: optInsErr } = await supabase
            .from('menu_item_options')
            .insert({
              menu_item_id: itemRecord.id,
              name: opt.name,
              min_selections: opt.min_selections,
              max_selections: opt.max_selections,
              is_required: opt.is_required,
              display_order: optOrder,
            })
            .select()
            .single();

          if (optInsErr || !optRecord) {
            console.error(`Failed to insert option "${opt.name}" for "${item.name}":`, optInsErr);
            continue;
          }

          let valOrder = 0;
          for (const val of opt.values) {
            valOrder++;
            await supabase.from('menu_item_option_values').insert({
              option_id: optRecord.id,
              name: val.name,
              price_modifier: val.price_modifier,
              is_default: val.is_default,
              is_available: true,
              display_order: valOrder,
            });
          }
        }
      }
    }
  }

  console.log('--- SEEDING COMPLETED SUCCESSFULLY! ---');
}

seed().catch((err) => console.error('Seeding script error:', err));
