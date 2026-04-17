const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const dotenv   = require('dotenv');
const path     = require('path');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/api/auth',    require('./routes/auth'));
app.use('/api/snacks',  require('./routes/snacks'));
app.use('/api/orders',  require('./routes/orders'));
app.use('/api/ratings', require('./routes/ratings'));
app.use('/api/users',   require('./routes/users'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB connected successfully');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`\n🚀 SnackHub server running!`);
      console.log(`📱 Open http://localhost:${PORT} in your browser\n`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('\n👉 Make sure MongoDB is running!');
    console.log('   Windows : Start MongoDB from Services, or run: mongod');
    console.log('   Mac/Linux: mongod --dbpath /data/db');
    console.log('   OR use free MongoDB Atlas: https://cloud.mongodb.com\n');
    process.exit(1);
  });

async function seedDatabase() {
  const User   = require('./models/User');
  const Snack  = require('./models/Snack');
  const bcrypt = require('bcryptjs');
  if (await User.countDocuments() > 0) { console.log('ℹ️  Database already seeded — skipping.'); return; }
  console.log('🌱 Seeding demo data...');
  const demoUsers = [
    { collegeId:'CS22B001', name:'Arjun Kumar',   dept:'CSE',   room:'A-204', password:'1234' },
    { collegeId:'EC21B045', name:'Priya Sharma',  dept:'ECE',   room:'B-112', password:'1234' },
    { collegeId:'ME22A033', name:'Rahul Nair',    dept:'MECH',  room:'C-308', password:'1234' },
    { collegeId:'IT21C022', name:'Sneha Reddy',   dept:'IT',    room:'D-105', password:'1234' },
    { collegeId:'EE23D011', name:'Karthik Menon', dept:'EEE',   room:'A-310', password:'1234' },
    { collegeId:'CV22B078', name:'Divya Patel',   dept:'CIVIL', room:'C-201', password:'1234' },
    { collegeId:'ME21A056', name:'Aditya Singh',  dept:'MECH',  room:'B-404', password:'1234' },
  ];
  const created = [];
  for (const u of demoUsers) {
    const user = await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
    created.push(user);
  }
  const uid = (id) => created.find(x => x.collegeId === id)._id;
  await Snack.insertMany([
    { name:'Lays Magic Masala',      category:'Chips & Crisps',     price:20, quantity:5,  emoji:'🍟', description:'Unopened packet',          owner:uid('EC21B045') },
    { name:'Frooti Mango Juice',     category:'Drinks & Juices',    price:20, quantity:6,  emoji:'🥭', description:'Chilled, buy fast!',        owner:uid('EC21B045') },
    { name:'Parle-G Biscuits',       category:'Biscuits & Cookies', price:10, quantity:10, emoji:'🍪', description:'Full pack, sealed',          owner:uid('EC21B045') },
    { name:'Kurkure Masala Munch',   category:'Chips & Crisps',     price:15, quantity:4,  emoji:'🌶️', description:'Extra spicy',               owner:uid('EC21B045') },
    { name:'Dairy Milk Silk',        category:'Chocolates',         price:55, quantity:2,  emoji:'🍫', description:'Extra from care package',   owner:uid('ME22A033') },
    { name:'Maggi Masala Noodles',   category:'Instant Noodles',    price:15, quantity:8,  emoji:'🍜', description:'Masala flavour, sealed',    owner:uid('ME22A033') },
    { name:'Too Yumm! Multigrain',   category:'Chips & Crisps',     price:10, quantity:4,  emoji:'🥨', description:'Healthier option',          owner:uid('ME22A033') },
    { name:'Horlicks Biscuits',      category:'Biscuits & Cookies', price:25, quantity:3,  emoji:'🫓', description:'Health biscuits',           owner:uid('ME22A033') },
    { name:'Cadbury 5 Star',         category:'Chocolates',         price:20, quantity:5,  emoji:'⭐', description:'Classic 5 Star bar',        owner:uid('ME22A033') },
    { name:'Yippee Noodles',         category:'Instant Noodles',    price:15, quantity:6,  emoji:'🍝', description:'Magic masala flavour',      owner:uid('IT21C022') },
    { name:'Haldiram Aloo Bhujia',   category:'Namkeen',            price:30, quantity:3,  emoji:'🥔', description:'Big packet, sharing size',  owner:uid('IT21C022') },
    { name:'Sting Energy Drink',     category:'Drinks & Juices',    price:30, quantity:4,  emoji:'⚡', description:'Strawberry blast',          owner:uid('IT21C022') },
    { name:'KitKat Wafer Bar',       category:'Chocolates',         price:30, quantity:3,  emoji:'🍫', description:'Have a break!',             owner:uid('IT21C022') },
    { name:'Pringles Original',      category:'Chips & Crisps',     price:80, quantity:1,  emoji:'🫙', description:'Imported, rare find!',      owner:uid('IT21C022') },
    { name:'Oreo Chocolate Cream',   category:'Biscuits & Cookies', price:30, quantity:5,  emoji:'🖤', description:'Classic Oreos, sealed',     owner:uid('EE23D011') },
    { name:'Roasted Peanuts',        category:'Nuts & Seeds',       price:20, quantity:7,  emoji:'🥜', description:'Salted, great for study',   owner:uid('EE23D011') },
    { name:'Maaza Mango Tetra',      category:'Drinks & Juices',    price:25, quantity:5,  emoji:'🧃', description:'200ml pack, chilled',       owner:uid('EE23D011') },
    { name:'Bikano Chana Chur',      category:'Namkeen',            price:20, quantity:4,  emoji:'🫘', description:'Crunchy and spicy',         owner:uid('EE23D011') },
    { name:'Eclairs Toffees',        category:'Sweets & Candies',   price:15, quantity:6,  emoji:'🍬', description:'Chocolate eclairs 10pcs',   owner:uid('CV22B078') },
    { name:'Bournvita Health Drink', category:'Drinks & Juices',    price:40, quantity:2,  emoji:'☕', description:'200g pack',                 owner:uid('CV22B078') },
    { name:'Hide & Seek Choco Chip', category:'Biscuits & Cookies', price:25, quantity:4,  emoji:'🍪', description:'Dark chocolate chips',      owner:uid('CV22B078') },
    { name:'Sunflower Seeds Pack',   category:'Nuts & Seeds',       price:25, quantity:3,  emoji:'🌻', description:'Roasted, lightly salted',   owner:uid('CV22B078') },
    { name:'Thums Up 500ml',         category:'Drinks & Juices',    price:35, quantity:3,  emoji:'🥤', description:'Chilled bottle',            owner:uid('ME21A056') },
    { name:'Doritos Nacho Cheese',   category:'Chips & Crisps',     price:60, quantity:2,  emoji:'🌽', description:'Imported bag',              owner:uid('ME21A056') },
    { name:'Kaju Katli (100g)',      category:'Sweets & Candies',   price:70, quantity:1,  emoji:'💎', description:'Home-made by mom!',         owner:uid('ME21A056') },
    { name:'Cup Noodles Chicken',    category:'Instant Noodles',    price:30, quantity:5,  emoji:'🍲', description:'Just add hot water',        owner:uid('ME21A056') },
  ]);
  console.log('✅ Seeded 7 users and 26 snacks!');
}
