require('dotenv').config()
const mongoose = require('mongoose')

const image = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`

const wikipediaImage = (url) => url

const categories = [
  { CategoryName: 'Biryani & Rice' },
  { CategoryName: 'North Indian' },
  { CategoryName: 'South Indian' },
  { CategoryName: 'Street Food' },
  { CategoryName: 'Breads & Sides' },
  { CategoryName: 'Desserts & Drinks' }
]

const foodItems = [
  { name: 'Hyderabadi Chicken Biryani', CategoryName: 'Biryani & Rice', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Hyderabadi_Chicken_Biryani.jpg/960px-Hyderabadi_Chicken_Biryani.jpg'), options: [{ half: '220', full: '380' }] },
  { name: 'Vegetable Dum Biryani', CategoryName: 'Biryani & Rice', img: image('photo-1563379926898-05f4575a45d8'), options: [{ half: '180', full: '320' }] },
  { name: 'Jeera Rice', CategoryName: 'Biryani & Rice', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Jeera-rice.JPG/960px-Jeera-rice.JPG'), options: [{ half: '120', full: '200' }] },
  { name: 'Chicken Fried Rice', CategoryName: 'Biryani & Rice', img: image('photo-1603133872878-684f208fb84b'), options: [{ half: '180', full: '300' }] },
  { name: 'Paneer Tikka Masala', CategoryName: 'North Indian', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Paneer_tikka.jpg/960px-Paneer_tikka.jpg'), options: [{ half: '180', full: '310' }] },
  { name: 'Butter Chicken', CategoryName: 'North Indian', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg/960px-Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg'), options: [{ half: '220', full: '390' }] },
  { name: 'Dal Makhani', CategoryName: 'North Indian', img: image('photo-1585937421612-70a008356fbe'), options: [{ half: '150', full: '260' }] },
  { name: 'Chole Bhature', CategoryName: 'North Indian', img: image('photo-1626132647523-66f5bf380027'), options: [{ single: '140', plate: '220' }] },
  { name: 'Rajma Masala', CategoryName: 'North Indian', img: image('photo-1547592180-85f173990554'), options: [{ half: '150', full: '270' }] },
  { name: 'Masala Dosa', CategoryName: 'South Indian', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Masala_Dosa_and_Vada.jpg/960px-Masala_Dosa_and_Vada.jpg'), options: [{ regular: '120', special: '180' }] },
  { name: 'Idli Sambar', CategoryName: 'South Indian', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Idli_Sambar.JPG/960px-Idli_Sambar.JPG'), options: [{ two_piece: '100', four_piece: '170' }] },
  { name: 'Medu Vada', CategoryName: 'South Indian', img: image('photo-1630383249896-424e482df921'), options: [{ two_piece: '90', four_piece: '150' }] },
  { name: 'Uttapam', CategoryName: 'South Indian', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Mini_Uttappam.jpg/960px-Mini_Uttappam.jpg'), options: [{ regular: '130', special: '190' }] },
  { name: 'Samosa', CategoryName: 'Street Food', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Samosas%2C_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_%2801%29.jpg/960px-Samosas%2C_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_%2801%29.jpg'), options: [{ two_piece: '60', plate: '120' }] },
  { name: 'Pav Bhaji', CategoryName: 'Street Food', img: image('photo-1606491956689-2ea866880c84'), options: [{ regular: '140', special: '210' }] },
  { name: 'Pani Puri', CategoryName: 'Street Food', img: image('photo-1601050690117-94f5f6fa8bd7'), options: [{ six_piece: '90', plate: '150' }] },
  { name: 'Aloo Tikki Chaat', CategoryName: 'Street Food', img: image('photo-1626132647523-66f5bf380027'), options: [{ regular: '110', plate: '170' }] },
  { name: 'Vada Pav', CategoryName: 'Street Food', img: image('photo-1606491956689-2ea866880c84'), options: [{ single: '60', combo: '110' }] },
  { name: 'Butter Naan', CategoryName: 'Breads & Sides', img: image('photo-1613292808091-c4a5f1b7e6cd'), options: [{ one: '55', two: '100' }] },
  { name: 'Garlic Naan', CategoryName: 'Breads & Sides', img: image('photo-1633945274405-b6c8069047b0'), options: [{ one: '65', two: '120' }] },
  { name: 'Tandoori Roti', CategoryName: 'Breads & Sides', img: image('photo-1626776876729-bab4369a5a5a'), options: [{ one: '35', two: '65' }] },
  { name: 'Mixed Raita', CategoryName: 'Breads & Sides', img: image('photo-1625944228741-cf3096c4b2a8'), options: [{ bowl: '90', large_bowl: '150' }] },
  { name: 'Gulab Jamun', CategoryName: 'Desserts & Drinks', img: image('photo-1666190092159-3171cf0fbb6d'), options: [{ two_piece: '90', four_piece: '160' }] },
  { name: 'Kesar Kulfi', CategoryName: 'Desserts & Drinks', img: image('photo-1567206563064-6f60f40a2b57'), options: [{ regular: '80', double: '140' }] },
  { name: 'Masala Chaas', CategoryName: 'Desserts & Drinks', img: image('photo-1621263764928-df1444c5e859'), options: [{ glass: '50', large: '90' }] },
  { name: 'Mango Lassi', CategoryName: 'Desserts & Drinks', img: wikipediaImage('https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Mango_Lassi_.jpg/960px-Mango_Lassi_.jpg'), options: [{ regular: '100', large: '150' }] }
]

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set')
  await mongoose.connect(process.env.MONGO_URI)
  const db = mongoose.connection.db
  await db.collection('Categories').deleteMany({})
  await db.collection('food_items').deleteMany({})
  await db.collection('Categories').insertMany(categories)
  await db.collection('food_items').insertMany(foodItems)
  console.log(`Seeded ${categories.length} categories and ${foodItems.length} Indian dishes`)
  await mongoose.disconnect()
}

seed().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
