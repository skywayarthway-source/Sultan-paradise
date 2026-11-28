import { useEffect, useRef, useState } from 'react'
import { Room, RoomEvent } from 'livekit-client'
import { auth, db } from './firebase'
import { ref, onValue, set, push, remove, update } from 'firebase/database'
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth'
import './App.css'
import SeatGrid from './SeatGrid'

const initialFriends = [
  { id: 1, name: 'Ayesha', status: 'Online', color: 'avatar-0', photo: 'https://randomuser.me/api/portraits/women/44.jpg', message: 'Hey! How are you? 💗' },
  { id: 2, name: 'Sara', status: 'Online', color: 'avatar-1', photo: 'https://randomuser.me/api/portraits/women/68.jpg', message: 'Nice to see you!' },
  { id: 3, name: 'Noor', status: 'Away', color: 'avatar-2', photo: 'https://randomuser.me/api/portraits/women/65.jpg', message: 'See you soon 🌸' },
]

const giftCategories = [
  {
    name: 'Small Gifts',
    gifts: [
      { name: 'Rose', price: 99, emoji: '🌹' },
      { name: 'Lollipop', price: 99, emoji: '🍭' },
      { name: 'Balloon', price: 99, emoji: '🎈' },
      { name: 'Candle', price: 99, emoji: '🕯️' },
      { name: 'Tea Cup', price: 99, emoji: '☕' },
      { name: 'Heart', price: 199, emoji: '💖' },
      { name: 'Ice Cream', price: 199, emoji: '🍦' },
      { name: 'Cupcake', price: 199, emoji: '🧁' },
      { name: 'Perfume Drop', price: 199, emoji: '💧' },
      { name: 'Teddy Face', price: 199, emoji: '🐻' },
      { name: 'Bouquet', price: 399, emoji: '💐' },
      { name: 'Chocolate Box', price: 399, emoji: '🍫' },
      { name: 'Love Letter', price: 399, emoji: '💌' },
      { name: 'Music Note', price: 399, emoji: '🎵' },
      { name: 'Gold Star', price: 399, emoji: '⭐' },
      { name: 'Cake', price: 499, emoji: '🎂' },
      { name: 'Teddy Bear', price: 499, emoji: '🧸' },
      { name: 'Rose Basket', price: 499, emoji: '🧺' },
      { name: 'Sunglasses', price: 499, emoji: '🕶️' },
      { name: 'Ring Box', price: 499, emoji: '💍' },
      { name: 'Perfume', price: 599, emoji: '🧴' },
      { name: 'Handbag', price: 599, emoji: '👜' },
      { name: 'Lipstick', price: 599, emoji: '💄' },
      { name: 'Fairy Lights', price: 599, emoji: '✨' },
      { name: 'Flower Crown', price: 599, emoji: '🌸' },
      { name: 'Watch', price: 699, emoji: '⌚' },
      { name: 'Wallet', price: 699, emoji: '👛' },
      { name: 'Headphones', price: 699, emoji: '🎧' },
      { name: 'Sweet Hamper', price: 699, emoji: '🍬' },
      { name: 'Moon Lamp', price: 699, emoji: '🌙' },
      { name: 'Ring', price: 799, emoji: '💎' },
      { name: 'Necklace', price: 799, emoji: '📿' },
      { name: 'Bracelet', price: 799, emoji: '🔗' },
      { name: 'Angel Wings', price: 799, emoji: '🪽' },
      { name: 'Love Lock', price: 799, emoji: '🔒' },
      { name: 'Gold Bar', price: 899, emoji: '🪙' },
      { name: 'Violin', price: 899, emoji: '🎻' },
      { name: 'Crystal Heart', price: 899, emoji: '💗' },
      { name: 'Fireworks', price: 899, emoji: '🎆' },
      { name: 'Magic Lamp', price: 899, emoji: '🪔' },
      { name: 'Crown', price: 999, emoji: '👑' },
      { name: 'Gold Coins', price: 999, emoji: '💰' },
      { name: 'Love Rocket', price: 999, emoji: '🚀' },
      { name: 'Peacock', price: 999, emoji: '🦚' },
      { name: 'Treasure Chest', price: 999, emoji: '🗝️' }
    ]
  },
  {
    name: 'Medium Gifts',
    gifts: [
      { name: 'Sports Car', price: 9999, emoji: '🏎️' },
      { name: 'Motorbike', price: 9999, emoji: '🏍️' },
      { name: 'Hot Air Balloon', price: 9999, emoji: '🎈' },
      { name: 'Grand Piano', price: 9999, emoji: '🎹' },
      { name: 'Diamond', price: 19999, emoji: '💎' },
      { name: 'Yacht', price: 19999, emoji: '🛥️' },
      { name: 'Pearl Set', price: 19999, emoji: '🤍' },
      { name: 'Sapphire Necklace', price: 19999, emoji: '📿' },
      { name: 'Castle', price: 29999, emoji: '🏰' },
      { name: 'Carriage', price: 29999, emoji: '🐎' },
      { name: 'Speedboat', price: 29999, emoji: '🚤' },
      { name: 'Golden Guitar', price: 29999, emoji: '🎸' },
      { name: 'Rocket', price: 39999, emoji: '🚀' },
      { name: 'Magic Carpet', price: 39999, emoji: '🪄' },
      { name: 'Camel Caravan', price: 39999, emoji: '🐪' },
      { name: 'Jewel Box', price: 39999, emoji: '💝' },
      { name: 'Helicopter', price: 49999, emoji: '🚁' },
      { name: 'Gold Horse', price: 49999, emoji: '🐎' },
      { name: 'Chandelier', price: 49999, emoji: '💡' },
      { name: 'Dolphin Show', price: 49999, emoji: '🐬' },
      { name: 'Private Jet', price: 59999, emoji: '🛩️' },
      { name: 'Island Villa', price: 59999, emoji: '🏝️' },
      { name: 'Golden Tiger', price: 59999, emoji: '🐅' },
      { name: 'Rainbow Bridge', price: 59999, emoji: '🌈' }
    ]
  },
  {
    name: 'Big Gifts',
    gifts: [
      { name: 'Lion', price: 69999, emoji: '🦁' },
      { name: 'Phoenix', price: 69999, emoji: '🔥' },
      { name: 'Gold Eagle', price: 69999, emoji: '🦅' },
      { name: 'Dragon', price: 79999, emoji: '🐉' },
      { name: 'Unicorn', price: 79999, emoji: '🦄' },
      { name: 'Crystal Palace', price: 79999, emoji: '💎' },
      { name: 'Mansion', price: 89999, emoji: '🏡' },
      { name: 'Floating Island', price: 89999, emoji: '🏞️' },
      { name: 'Gold Throne', price: 89999, emoji: '🪑' },
      { name: 'Cruise Ship', price: 99999, emoji: '🛳️' },
      { name: 'Space Station', price: 99999, emoji: '🛰️' },
      { name: 'Diamond Crown', price: 99999, emoji: '👑' }
    ]
  },
  {
    name: 'Royal Gifts',
    gifts: [
      { name: 'Royal Elephant', price: 199999, emoji: '🐘' },
      { name: 'Pearl Palace', price: 199999, emoji: '🏛️' },
      { name: 'Skyline Tower', price: 299999, emoji: '🏙️' },
      { name: 'Sea Dragon', price: 299999, emoji: '🐲' },
      { name: 'Moon Base', price: 399999, emoji: '🌕' },
      { name: 'Peacock Throne', price: 399999, emoji: '🦚' },
      { name: 'Treasure Island', price: 499999, emoji: '🏝️' },
      { name: 'Royal Fleet', price: 499999, emoji: '⛵' },
      { name: 'Mountain Fort', price: 599999, emoji: '⛰️' },
      { name: 'Star Bridge', price: 599999, emoji: '🌉' },
      { name: 'Diamond Mountain', price: 699999, emoji: '💎' },
      { name: 'Golden City', price: 699999, emoji: '🌆' },
      { name: 'Sky Palace', price: 799999, emoji: '🏯' },
      { name: 'Crown Jewels', price: 799999, emoji: '💍' },
      { name: 'Planet', price: 899999, emoji: '🪐' },
      { name: "Sultan's Garden", price: 899999, emoji: '🌺' },
      { name: 'Golden Kingdom', price: 999999, emoji: '🏰' },
      { name: 'Eternal Flame', price: 999999, emoji: '🔥' },
      { name: 'Sultan Palace', price: 1000000, emoji: '👑' },
      { name: 'Sultan Galaxy', price: 1000000, emoji: '🌌' }
    ]
  }
]

const gifts = giftCategories.flatMap(category => category.gifts)

function ModernMic() {
  return <svg viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient id="modernRoomMic" x1="8" y1="3" x2="39" y2="45">
        <stop stopColor="#fff"/>
        <stop offset=".45" stopColor="#e58ac4"/>
        <stop offset="1" stopColor="#9675d6"/>
      </linearGradient>
    </defs>
    <rect x="18" y="5" width="12" height="25" rx="6" fill="url(#modernRoomMic)" stroke="#fff" strokeWidth="1.5"/>
    <path d="M12 22a12 12 0 0 0 24 0M24 34v7m-7 0h14" fill="none" stroke="#a66bb4" strokeWidth="3" strokeLinecap="round"/>
    <path d="M21 10v12m6-12v12" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".8"/>
  </svg>;
}

const translations = {
  "en": {
    "Loading SAIMA AKHTAR...": "Loading SAIMA AKHTAR...",
    "Create your account": "Create your account",
    "Welcome back": "Welcome back",
    "Join SAIMA AKHTAR and make beautiful memories.": "Join SAIMA AKHTAR and make beautiful memories.",
    "Log in to continue to your little world.": "Log in to continue to your little world.",
    "Email address": "Email address",
    "Enter your email": "Enter your email",
    "Password": "Password",
    "At least 6 characters": "At least 6 characters",
    "Please wait...": "Please wait...",
    "Create account": "Create account",
    "Log in": "Log in",
    "Resend Verification Email": "Resend Verification Email",
    "Already have an account? Log in": "Already have an account? Log in",
    "New here? Create an account": "New here? Create an account",
    "WELCOME TO YOUR WORLD": "WELCOME TO YOUR WORLD",
    "A place made": "A place made",
    "with love.": "with love.",
    "Chat, make friends, share gifts and create beautiful memories together.": "Chat, make friends, share gifts and create beautiful memories together.",
    "Start chatting": "Start chatting",
    "EXPLORE": "EXPLORE",
    "Your space": "Your space",
    "Messages": "Messages",
    "Chat with friends": "Chat with friends",
    "Gift Shop": "Gift Shop",
    "Send lovely gifts": "Send lovely gifts",
    "Voice Rooms": "Voice Rooms",
    "Talk together": "Talk together",
    "Meet your people": "Meet your people",
    "YOUR PEOPLE": "YOUR PEOPLE",
    "Online friends": "Online friends",
    "See all →": "See all →",
    "YOUR COMMUNITY": "YOUR COMMUNITY",
    "Your friends": "Your friends",
    "Find your people and stay connected.": "Find your people and stay connected.",
    "Search friends...": "Search friends...",
    "NEW CONNECTIONS": "NEW CONNECTIONS",
    "Friend requests": "Friend requests",
    "Wants to be your friend": "Wants to be your friend",
    "Accept": "Accept",
    "All friends": "All friends",
    "Online now": "Online now",
    "Away": "Away",
    "Message": "Message",
    "DISCOVER": "DISCOVER",
    "People you may know": "People you may know",
    "New member": "New member",
    "Add friend +": "Add friend +",
    "STAY CONNECTED": "STAY CONNECTED",
    "Your messages": "Your messages",
    "Your conversations, all in one place.": "Your conversations, all in one place.",
    "Search conversations...": "Search conversations...",
    "Start a conversation": "Start a conversation",
    "Find new friends": "Find new friends",
    "Write a lovely message...": "Write a lovely message...",
    "Send a gift": "Send a gift",
    "LIVE VOICE ROOM": "LIVE VOICE ROOM",
    "Welcome to your little world.": "Welcome to your little world.",
    "Room is open · Demo mode": "Room is open · Demo mode",
    "Turn Mic Off": "Turn Mic Off",
    "Take Mic": "Take Mic",
    "Back to Rooms": "Back to Rooms",
    "LET'S TALK": "LET'S TALK",
    "Voice rooms": "Voice rooms",
    "Join a room and enjoy the moment.": "Join a room and enjoy the moment.",
    "YOUR OWN SPACE": "YOUR OWN SPACE",
    "Create a room": "Create a room",
    "Enter room name...": "Enter room name...",
    "Room description (optional)...": "Room description (optional)...",
    "Create Room": "Create Room",
    "Search rooms...": "Search rooms...",
    "people listening": "people listening",
    "Join": "Join",
    "Edit": "Edit",
    "Delete": "Delete",
    "SHARE SOME LOVE": "SHARE SOME LOVE",
    "Gift shop": "Gift shop",
    "Little surprises, big smiles.": "Little surprises, big smiles.",
    "Send": "Send",
    "YOUR UPDATES": "YOUR UPDATES",
    "Your notifications": "Your notifications",
    "All your latest activity in one place.": "All your latest activity in one place.",
    "notifications": "notifications",
    "Clear all": "Clear all",
    "You're all caught up!": "You're all caught up!",
    "New updates will appear here.": "New updates will appear here.",
    "Tap to close": "Tap to close",
    "YOUR PROFILE": "YOUR PROFILE",
    "Your Name": "Your Name",
    "Friends": "Friends",
    "Coins": "Coins",
    "Membership": "Membership",
    "ABOUT YOU": "ABOUT YOU",
    "Personal Information": "Personal Information",
    "Display Name": "Display Name",
    "Enter your name": "Enter your name",
    "Age": "Age",
    "Enter your age": "Enter your age",
    "Country": "Country",
    "Enter your country": "Enter your country",
    "City": "City",
    "Enter your city": "Enter your city",
    "YOUR SPECIAL PEOPLE": "YOUR SPECIAL PEOPLE",
    "Besties & Family (10)": "Besties & Family (10)",
    "Choose your own relationships. All ten spaces are optional.": "Choose your own relationships. All ten spaces are optional.",
    "Bestie": "Bestie",
    "Sister": "Sister",
    "Brother": "Brother",
    "Enter person's name": "Enter person's name",
    "Open Gift Shop": "Open Gift Shop",
    "Log out": "Log out",
    "Choose language": "Choose language",
    "A heart from Pakistan to Bangladesh": "A heart from Pakistan to Bangladesh"
  },
  "ur": {
    "Loading SAIMA AKHTAR...": "SAIMA AKHTAR لوڈ ہو رہی ہے...",
    "Create your account": "اپنا اکاؤنٹ بنائیں",
    "Welcome back": "واپس خوش آمدید",
    "Join SAIMA AKHTAR and make beautiful memories.": "SAIMA AKHTAR میں شامل ہوں اور خوبصورت یادیں بنائیں۔",
    "Log in to continue to your little world.": "اپنی دنیا میں جانے کے لیے لاگ اِن کریں۔",
    "Email address": "ای میل ایڈریس",
    "Enter your email": "اپنی ای میل لکھیں",
    "Password": "پاس ورڈ",
    "At least 6 characters": "کم از کم 6 حروف",
    "Please wait...": "انتظار کریں...",
    "Create account": "اکاؤنٹ بنائیں",
    "Log in": "لاگ اِن",
    "Resend Verification Email": "تصدیقی ای میل دوبارہ بھیجیں",
    "Already have an account? Log in": "اکاؤنٹ موجود ہے؟ لاگ اِن کریں",
    "New here? Create an account": "نئے ہیں؟ اکاؤنٹ بنائیں",
    "WELCOME TO YOUR WORLD": "آپ کی دنیا میں خوش آمدید",
    "A place made": "ایک جگہ جو بنی ہے",
    "with love.": "محبت کے ساتھ۔",
    "Chat, make friends, share gifts and create beautiful memories together.": "باتیں کریں، دوست بنائیں، تحفے دیں اور خوبصورت یادیں بنائیں۔",
    "Start chatting": "بات شروع کریں",
    "EXPLORE": "دریافت کریں",
    "Your space": "آپ کی جگہ",
    "Messages": "پیغامات",
    "Chat with friends": "دوستوں سے بات کریں",
    "Gift Shop": "تحائف کی دکان",
    "Send lovely gifts": "پیارے تحفے بھیجیں",
    "Voice Rooms": "وائس رومز",
    "Talk together": "مل کر بات کریں",
    "Meet your people": "اپنے دوستوں سے ملیں",
    "YOUR PEOPLE": "آپ کے اپنے",
    "Online friends": "آن لائن دوست",
    "See all →": "سب دیکھیں ←",
    "YOUR COMMUNITY": "آپ کی کمیونٹی",
    "Your friends": "آپ کے دوست",
    "Find your people and stay connected.": "اپنے دوست تلاش کریں اور رابطے میں رہیں۔",
    "Search friends...": "دوست تلاش کریں...",
    "NEW CONNECTIONS": "نئے رابطے",
    "Friend requests": "دوستی کی درخواستیں",
    "Wants to be your friend": "آپ کا دوست بننا چاہتا ہے",
    "Accept": "قبول کریں",
    "All friends": "تمام دوست",
    "Online now": "ابھی آن لائن",
    "Away": "غیر حاضر",
    "Message": "پیغام",
    "DISCOVER": "تلاش کریں",
    "People you may know": "وہ لوگ جنہیں آپ جان سکتے ہیں",
    "New member": "نیا ممبر",
    "Add friend +": "دوست بنائیں +",
    "STAY CONNECTED": "رابطے میں رہیں",
    "Your messages": "آپ کے پیغامات",
    "Your conversations, all in one place.": "آپ کی تمام گفتگو ایک جگہ۔",
    "Search conversations...": "گفتگو تلاش کریں...",
    "Start a conversation": "گفتگو شروع کریں",
    "Find new friends": "نئے دوست تلاش کریں",
    "Write a lovely message...": "پیار بھرا پیغام لکھیں...",
    "Send a gift": "تحفہ بھیجیں",
    "LIVE VOICE ROOM": "لائیو وائس روم",
    "Welcome to your little world.": "آپ کی پیاری دنیا میں خوش آمدید۔",
    "Room is open · Demo mode": "روم کی حالت",
    "Turn Mic Off": "مائیک بند کریں",
    "Take Mic": "مائیک لیں",
    "Back to Rooms": "رومز پر واپس جائیں",
    "LET'S TALK": "آئیے بات کریں",
    "Voice rooms": "وائس رومز",
    "Join a room and enjoy the moment.": "روم میں شامل ہوں اور لطف اٹھائیں۔",
    "YOUR OWN SPACE": "آپ کی اپنی جگہ",
    "Create a room": "روم بنائیں",
    "Enter room name...": "روم کا نام لکھیں...",
    "Room description (optional)...": "روم کی تفصیل (اختیاری)...",
    "Create Room": "روم بنائیں",
    "Search rooms...": "رومز تلاش کریں...",
    "people listening": "لوگ سن رہے ہیں",
    "Join": "شامل ہوں",
    "Edit": "ترمیم",
    "Delete": "حذف کریں",
    "SHARE SOME LOVE": "محبت بانٹیں",
    "Gift shop": "تحائف کی دکان",
    "Little surprises, big smiles.": "چھوٹے تحفے، بڑی خوشیاں۔",
    "Send": "بھیجیں",
    "YOUR UPDATES": "آپ کی تازہ خبریں",
    "Your notifications": "آپ کی اطلاعات",
    "All your latest activity in one place.": "آپ کی تمام تازہ سرگرمیاں ایک جگہ۔",
    "notifications": "اطلاعات",
    "Clear all": "سب صاف کریں",
    "You're all caught up!": "آپ نے سب دیکھ لیا!",
    "New updates will appear here.": "نئی اطلاعات یہاں آئیں گی۔",
    "Tap to close": "بند کرنے کے لیے دبائیں",
    "YOUR PROFILE": "آپ کا پروفائل",
    "Your Name": "آپ کا نام",
    "Friends": "دوست",
    "Coins": "کوائنز",
    "Membership": "ممبرشپ",
    "ABOUT YOU": "آپ کے بارے میں",
    "Personal Information": "ذاتی معلومات",
    "Display Name": "ڈسپلے نام",
    "Enter your name": "اپنا نام لکھیں",
    "Age": "عمر",
    "Enter your age": "اپنی عمر لکھیں",
    "Country": "ملک",
    "Enter your country": "اپنا ملک لکھیں",
    "City": "شہر",
    "Enter your city": "اپنا شہر لکھیں",
    "YOUR SPECIAL PEOPLE": "آپ کے خاص لوگ",
    "Besties & Family (10)": "دوست اور خاندان (10)",
    "Choose your own relationships. All ten spaces are optional.": "اپنے رشتے منتخب کریں۔ تمام دس خانے اختیاری ہیں۔",
    "Bestie": "بہترین دوست",
    "Sister": "بہن",
    "Brother": "بھائی",
    "Enter person's name": "اس شخص کا نام لکھیں",
    "Open Gift Shop": "تحائف کی دکان کھولیں",
    "Log out": "لاگ آؤٹ",
    "Choose language": "زبان منتخب کریں",
    "A heart from Pakistan to Bangladesh": "پاکستان سے بنگلہ دیش تک محبت"
  },
  "bn": {
    "Loading SAIMA AKHTAR...": "SAIMA AKHTAR লোড হচ্ছে...",
    "Create your account": "তোমার অ্যাকাউন্ট তৈরি করো",
    "Welcome back": "আবার স্বাগতম",
    "Join SAIMA AKHTAR and make beautiful memories.": "SAIMA AKHTAR-এ যোগ দাও এবং সুন্দর স্মৃতি তৈরি করো।",
    "Log in to continue to your little world.": "তোমার ছোট্ট পৃথিবীতে যেতে লগ ইন করো।",
    "Email address": "ইমেইল ঠিকানা",
    "Enter your email": "তোমার ইমেইল লিখো",
    "Password": "পাসওয়ার্ড",
    "At least 6 characters": "কমপক্ষে ৬টি অক্ষর",
    "Please wait...": "অপেক্ষা করো...",
    "Create account": "অ্যাকাউন্ট তৈরি করো",
    "Log in": "লগ ইন",
    "Resend Verification Email": "যাচাইকরণ ইমেইল আবার পাঠাও",
    "Already have an account? Log in": "আগে থেকেই অ্যাকাউন্ট আছে? লগ ইন করো",
    "New here? Create an account": "নতুন এখানে? অ্যাকাউন্ট তৈরি করো",
    "WELCOME TO YOUR WORLD": "তোমার পৃথিবীতে স্বাগতম",
    "A place made": "একটি জায়গা তৈরি",
    "with love.": "ভালোবাসা দিয়ে।",
    "Chat, make friends, share gifts and create beautiful memories together.": "চ্যাট করো, বন্ধু বানাও, উপহার দাও এবং সুন্দর স্মৃতি তৈরি করো।",
    "Start chatting": "চ্যাট শুরু করো",
    "EXPLORE": "ঘুরে দেখো",
    "Your space": "তোমার জায়গা",
    "Messages": "বার্তা",
    "Chat with friends": "বন্ধুদের সাথে চ্যাট করো",
    "Gift Shop": "উপহারের দোকান",
    "Send lovely gifts": "সুন্দর উপহার পাঠাও",
    "Voice Rooms": "ভয়েস রুম",
    "Talk together": "একসাথে কথা বলো",
    "Meet your people": "তোমার বন্ধুদের সাথে দেখা করো",
    "YOUR PEOPLE": "তোমার আপনজন",
    "Online friends": "অনলাইন বন্ধুরা",
    "See all →": "সব দেখো →",
    "YOUR COMMUNITY": "তোমার কমিউনিটি",
    "Your friends": "তোমার বন্ধুরা",
    "Find your people and stay connected.": "বন্ধু খুঁজে নাও এবং যোগাযোগ রাখো।",
    "Search friends...": "বন্ধু খুঁজো...",
    "NEW CONNECTIONS": "নতুন যোগাযোগ",
    "Friend requests": "বন্ধুত্বের অনুরোধ",
    "Wants to be your friend": "তোমার বন্ধু হতে চায়",
    "Accept": "গ্রহণ করো",
    "All friends": "সব বন্ধু",
    "Online now": "এখন অনলাইনে",
    "Away": "অনুপস্থিত",
    "Message": "বার্তা",
    "DISCOVER": "খুঁজে দেখো",
    "People you may know": "যাদের তুমি চিনতে পারো",
    "New member": "নতুন সদস্য",
    "Add friend +": "বন্ধু যোগ করো +",
    "STAY CONNECTED": "যোগাযোগ রাখো",
    "Your messages": "তোমার বার্তা",
    "Your conversations, all in one place.": "তোমার সব কথোপকথন এক জায়গায়।",
    "Search conversations...": "কথোপকথন খুঁজো...",
    "Start a conversation": "কথা শুরু করো",
    "Find new friends": "নতুন বন্ধু খুঁজো",
    "Write a lovely message...": "একটি সুন্দর বার্তা লেখো...",
    "Send a gift": "উপহার পাঠাও",
    "LIVE VOICE ROOM": "লাইভ ভয়েস রুম",
    "Welcome to your little world.": "তোমার ছোট্ট পৃথিবীতে স্বাগতম।",
    "Room is open · Demo mode": "রুমের অবস্থা",
    "Turn Mic Off": "মাইক বন্ধ করো",
    "Take Mic": "মাইক নাও",
    "Back to Rooms": "রুমে ফিরে যাও",
    "LET'S TALK": "চলো কথা বলি",
    "Voice rooms": "ভয়েস রুম",
    "Join a room and enjoy the moment.": "রুমে যোগ দাও এবং সময় উপভোগ করো।",
    "YOUR OWN SPACE": "তোমার নিজের জায়গা",
    "Create a room": "রুম তৈরি করো",
    "Enter room name...": "রুমের নাম লেখো...",
    "Room description (optional)...": "রুমের বিবরণ (ঐচ্ছিক)...",
    "Create Room": "রুম তৈরি করো",
    "Search rooms...": "রুম খুঁজো...",
    "people listening": "জন শুনছে",
    "Join": "যোগ দাও",
    "Edit": "সম্পাদনা",
    "Delete": "মুছে ফেলো",
    "SHARE SOME LOVE": "ভালোবাসা ছড়িয়ে দাও",
    "Gift shop": "উপহারের দোকান",
    "Little surprises, big smiles.": "ছোট উপহার, বড় হাসি।",
    "Send": "পাঠাও",
    "YOUR UPDATES": "তোমার আপডেট",
    "Your notifications": "তোমার নোটিফিকেশন",
    "All your latest activity in one place.": "তোমার সব নতুন কার্যকলাপ এক জায়গায়।",
    "notifications": "নোটিফিকেশন",
    "Clear all": "সব মুছে ফেলো",
    "You're all caught up!": "তুমি সব দেখে ফেলেছ!",
    "New updates will appear here.": "নতুন আপডেট এখানে আসবে।",
    "Tap to close": "বন্ধ করতে চাপ দাও",
    "YOUR PROFILE": "তোমার প্রোফাইল",
    "Your Name": "তোমার নাম",
    "Friends": "বন্ধু",
    "Coins": "কয়েন",
    "Membership": "সদস্যতা",
    "ABOUT YOU": "তোমার সম্পর্কে",
    "Personal Information": "ব্যক্তিগত তথ্য",
    "Display Name": "প্রদর্শিত নাম",
    "Enter your name": "তোমার নাম লেখো",
    "Age": "বয়স",
    "Enter your age": "তোমার বয়স লেখো",
    "Country": "দেশ",
    "Enter your country": "তোমার দেশ লেখো",
    "City": "শহর",
    "Enter your city": "তোমার শহর লেখো",
    "YOUR SPECIAL PEOPLE": "তোমার বিশেষ মানুষ",
    "Besties & Family (10)": "বন্ধু ও পরিবার (১০)",
    "Choose your own relationships. All ten spaces are optional.": "নিজের সম্পর্ক বেছে নাও। দশটি ঘরই ঐচ্ছিক।",
    "Bestie": "সেরা বন্ধু",
    "Sister": "বোন",
    "Brother": "ভাই",
    "Enter person's name": "ব্যক্তির নাম লেখো",
    "Open Gift Shop": "উপহারের দোকান খোলো",
    "Log out": "লগ আউট",
    "Choose language": "ভাষা নির্বাচন করো",
    "A heart from Pakistan to Bangladesh": "পাকিস্তান থেকে বাংলাদেশে ভালোবাসা"
  }
}


translations["my"] = {
  "Home": "ပင်မစာမျက်နှာ",
  "Friends": "သူငယ်ချင်းများ",
  "Chat": "စကားပြောရန်",
  "Rooms": "အခန်းများ",
  "Profile": "ပရိုဖိုင်",
  "Messages": "မက်ဆေ့ချ်များ",
  "Gift Shop": "လက်ဆောင်ဆိုင်",
  "Voice Rooms": "အသံခန်းများ",
  "Notifications": "အသိပေးချက်များ",
  "Settings": "ဆက်တင်များ",
  "Search": "ရှာဖွေရန်",
  "Send": "ပို့ရန်",
  "Cancel": "ပယ်ဖျက်ရန်",
  "Save": "သိမ်းရန်",
  "Edit Profile": "ပရိုဖိုင်ပြင်ရန်",
  "Country": "နိုင်ငံ",
  "Online": "အွန်လိုင်း",
  "Offline": "အော့ဖ်လိုင်း",
  "Away": "မရှိသေးပါ",
  "Add Friend": "သူငယ်ချင်းထည့်ရန်",
  "Accept": "လက်ခံရန်",
  "Decline": "ငြင်းပယ်ရန်",
  "Coins": "ဒင်္ဂါးများ",
  "Send Gift": "လက်ဆောင်ပို့ရန်",
  "Join Room": "အခန်းဝင်ရန်",
  "Leave Room": "အခန်းမှထွက်ရန်",
  "Welcome Back": "ပြန်လည်ကြိုဆိုပါတယ်",
  "Your Little World": "သင့်ရဲ့ကမ္ဘာလေး",
  "Choose language": "ဘာသာစကားရွေးပါ",
  "Loading...": "ဖွင့်နေသည်...",
  "Back": "နောက်သို့",
  "Close": "ပိတ်ရန်",
  "Done": "ပြီးပါပြီ",
  "Create Room": "အခန်းဖန်တီးရန်",
  "No friends yet": "သူငယ်ချင်းမရှိသေးပါ",
  "Start chatting": "စကားစပြောပါ",
  "Type a message": "စာရိုက်ပါ",
  "Gift": "လက်ဆောင်",
  "Rose": "နှင်းဆီ",
  "Heart": "နှလုံးသား",
  "Teddy": "ဝက်ဝံရုပ်",
  "Crown": "သရဖူ",
  "Diamond": "စိန်",
  "Castle": "ရဲတိုက်",
  "Bio": "ကိုယ်ရေးအကျဉ်း",
  "About Me": "ကျွန်ုပ်အကြောင်း",
  "Gender": "လိင်",
  "Male": "အမျိုးသား",
  "Female": "အမျိုးသမီး",
  "Age": "အသက်",
  "Username": "အသုံးပြုသူအမည်",
  "Logout": "ထွက်ရန်",
  "Sign Up": "အကောင့်ဖွင့်ရန်",
  "Sign In": "ဝင်ရန်",
  "Continue": "ဆက်လုပ်ရန်",
  "Bestie": "အချစ်ဆုံးသူငယ်ချင်း",
  "Sister": "အစ်မ",
  "Brother": "အစ်ကို",
  "View Profile": "ပရိုဖိုင်ကြည့်ရန်",
  "No messages yet": "မက်ဆေ့ချ်မရှိသေးပါ",
  "Room ID": "အခန်း ID",
  "Mic On": "မိုက်ဖွင့်ထားသည်",
  "Mic Off": "မိုက်ပိတ်ထားသည်",
  "Welcome to SAIMA AKHTAR": "SAIMA AKHTAR မှ ကြိုဆိုပါတယ်"
};

const COUNTRIES = [
  { name: 'Indonesia', flag: '🇮🇩' },
  { name: 'Bangladesh', flag: '🇧🇩' },
  { name: 'India', flag: '🇮🇳' },
  { name: 'Pakistan', flag: '🇵🇰' },
  { name: 'Philippines', flag: '🇵🇭' },
  { name: 'Qatar', flag: '🇶🇦' },
  { name: 'Saudi Arabia', flag: '🇸🇦' },
  { name: 'Singapore', flag: '🇸🇬' },
  { name: 'Thailand', flag: '🇹🇭' },
  { name: 'Myanmar', flag: '🇲🇲' },
  { name: 'UAE', flag: '🇦🇪' },
  { name: 'United States', flag: '🇺🇸' },
  { name: 'World', flag: '🌍' },
];

function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem('rima-islam-language') || 'en')
  const t = value => translations[language]?.[value] || value
  const changeLanguage = value => {
    setLanguage(value)
    localStorage.setItem('rima-islam-language', value)
  }

  const [authUser, setAuthUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authMode, setAuthMode] = useState('signup')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authNotice, setAuthNotice] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, user => {
      setAuthUser(user)
      setAuthLoading(false)
    })
  }, [])

  const handleAuth = async (event) => {
    event.preventDefault()
    setAuthBusy(true)
    setAuthNotice('')

    try {
      if (authMode === 'signup') {
        const result = await createUserWithEmailAndPassword(
          auth, authEmail.trim(), authPassword
        )
        setAuthUser(result.user)
        setAuthNotice('Account created successfully! Welcome to SAIMA AKHTAR.')
      } else {
        const result = await signInWithEmailAndPassword(
          auth, authEmail.trim(), authPassword
        )
        setAuthUser(result.user)
      }
    } catch (error) {
      const messages = {
        'auth/email-already-in-use': 'This email is already registered. Please log in.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Password must be at least 6 characters.',
        'auth/invalid-credential': 'Incorrect email or password.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/network-request-failed': 'Network error. Check your internet connection.'
      }
      setAuthNotice(messages[error.code] || error.message)
    } finally {
      setAuthBusy(false)
    }
  }
  const handleForgotPassword = async () => {
    if (!authEmail.trim()) {
      setAuthNotice('Enter your email address first.')
      return
    }

    setAuthBusy(true)
    setAuthNotice('')

    try {
      await sendPasswordResetEmail(auth, authEmail.trim())
      setAuthNotice('Password reset link sent. Check your inbox and spam folder.')
    } catch (error) {
      const messages = {
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/user-not-found': 'No account was found with this email.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/network-request-failed': 'Network error. Check your internet connection.'
      }
      setAuthNotice(messages[error.code] || error.message)
    } finally {
      setAuthBusy(false)
    }
  }

  const handleResendVerification = async () => {
    if (!authEmail.trim() || !authPassword) {
      setAuthNotice('Enter your email and password first.')
      return
    }

    setAuthBusy(true)
    setAuthNotice('')

    try {
      const result = await signInWithEmailAndPassword(
        auth, authEmail.trim(), authPassword
      )
      await result.user.reload()

      if (result.user.emailVerified) {
        setAuthUser(result.user)
        setAuthNotice('Your email is already verified. You can continue.')
      } else {
        await sendEmailVerification(result.user)
        await signOut(auth)
        setAuthNotice('Firebase accepted the verification email request. Check your inbox and spam folder.')
      }
    } catch (error) {
      setAuthNotice(`Firebase error: ${error.code || error.message}`)
    } finally {
      setAuthBusy(false)
    }
  }

  const [profile, setProfile] = useState({
    displayName: '',
    photoURL: '',
    age: '',
    country: 'Pakistan',
    city: '',
    relationships: Array.from({ length: 10 }, () => ({ type: 'Bestie', name: '' }))
  })
  const [profileOwnerUid, setProfileOwnerUid] = useState('')

  useEffect(() => {
    if (!authUser?.uid) return

    const uid = authUser.uid
    const profileRef = ref(db, `publicProfiles/${uid}`)

    const unsubscribe = onValue(profileRef, snapshot => {
      let saved = snapshot.exists() ? snapshot.val() : null

      if (!saved) {
        try {
          saved = JSON.parse(localStorage.getItem(`rima-islam-profile-${uid}`) || 'null')
        } catch {
          saved = null
        }
      }

      const nextProfile = {
        displayName: saved?.displayName || '',
        photoURL: saved?.photoURL || '',
        age: saved?.age || '',
        country: saved?.country || 'Pakistan',
        city: saved?.city || '',
        relationships: Array.from(
          { length: 10 },
          (_, i) => saved?.relationships?.[i] || { type: 'Bestie', name: '' }
        )
      }

      setProfile(old =>
        JSON.stringify(old) === JSON.stringify(nextProfile) ? old : nextProfile
      )
      setProfileOwnerUid(uid)
    }, error => {
      console.error('Could not load online profile:', error)
    })

    return unsubscribe
  }, [authUser?.uid])

  useEffect(() => {
    if (!authUser?.uid || profileOwnerUid !== authUser.uid) return

    const uid = authUser.uid
    const saveTimer = setTimeout(() => {
      const payload = {
        ...profile,
        uid,
        updatedAt: Date.now()
      }

      localStorage.setItem(
        `rima-islam-profile-${uid}`,
        JSON.stringify(profile)
      )

      set(ref(db, `publicProfiles/${uid}`), payload).catch(error => {
        console.error('Could not save online profile:', error)
      })
    }, 800)

    return () => clearTimeout(saveTimer)
  }, [profile, profileOwnerUid, authUser?.uid])

  const updateRelationship = (index, field, value) => {
    setProfile(old => ({
      ...old,
      relationships: old.relationships.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }
  const [page, setPage] = useState('Home')
  const [coins, setCoins] = useState(10000)
  const [friends, setFriends] = useState([])
  const [requests, setRequests] = useState([])
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [selectedFriend, setSelectedFriend] = useState(null)
  const [giftRecipientUid, setGiftRecipientUid] = useState('')
  const [chats, setChats] = useState({})
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rima-islam-notifications')) || []
    } catch {
      return []
    }
  })
  const [activeRoom, setActiveRoom] = useState(null)
  const [micOn, setMicOn] = useState(false)
  const voiceRoomRef = useRef(null)
  const [voiceStatus, setVoiceStatus] = useState('Disconnected')
  const [voiceParticipants, setVoiceParticipants] = useState([])

  useEffect(() => {
    let cancelled = false
    let room = null

    const connectVoiceRoom = async () => {
      if (!activeRoom || !authUser) {
        setVoiceStatus('Disconnected')
        return
      }

      setVoiceStatus('Connecting...')
      setVoiceParticipants([])
      setMicOn(false)
      let connectionStage = 'Requesting voice token'

      try {
        const idToken = await authUser.getIdToken()
        const response = await fetch(
          'https://sultan-paradise-token.skywayarthway.workers.dev',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`
            },
            body: JSON.stringify({ roomName: activeRoom.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-') })
          }
        )

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error || 'Could not get voice access token.')
        }

        if (cancelled) return

        room = new Room({ adaptiveStream: true, dynacast: true })
        voiceRoomRef.current = room

        const refreshParticipants = () => {
          if (!cancelled) {
            setVoiceParticipants(Array.from(room.remoteParticipants.values()))
          }
        }

        room.on(RoomEvent.ParticipantConnected, refreshParticipants)
        room.on(RoomEvent.ParticipantDisconnected, refreshParticipants)
        room.on(RoomEvent.TrackMuted, refreshParticipants)
        room.on(RoomEvent.TrackUnmuted, refreshParticipants)
        room.on(RoomEvent.ActiveSpeakersChanged, refreshParticipants)

        connectionStage = 'Connecting to LiveKit server'
        await room.connect(data.serverUrl, data.token)

        if (cancelled) {
          room.disconnect()
          return
        }

        refreshParticipants()
        setVoiceStatus('Connected')
      } catch (error) {
        console.error('LiveKit connection failed:', error)
        if (!cancelled) {
          setVoiceStatus('Connection failed')
          setNotice(`${connectionStage}: ${error.message || 'Unknown error'}`)
        }
      }
    }

    connectVoiceRoom()

    return () => {
      cancelled = true
      if (room) {
        room.removeAllListeners()
        room.disconnect()
      }
      if (voiceRoomRef.current === room) voiceRoomRef.current = null
      setVoiceParticipants([])
      setMicOn(false)
    }
  }, [activeRoom, authUser])

  const toggleVoiceMicrophone = async () => {
    const room = voiceRoomRef.current
    if (!room || room.state !== 'connected') {
      setNotice('Please wait until the voice room connects.')
      return
    }

    try {
      const enabled = !micOn
      await room.localParticipant.setMicrophoneEnabled(enabled)
      setMicOn(enabled)
    } catch (error) {
      console.error('Microphone error:', error)
      setNotice('Microphone could not be enabled. Check browser permission.')
    }
  }
  const [micSeatCount, setMicSeatCount] = useState(5)
  const defaultRooms = [
    { id: 'default-love-lounge', name: 'Love Lounge', description: 'A place to share lovely moments.', emoji: '🌸', listeners: 8, isOwner: false },
    { id: 'default-friends-forever', name: 'Friends Forever', description: 'Meet friends and enjoy together.', emoji: '🌙', listeners: 13, isOwner: false },
    { id: 'default-night-vibes', name: 'Night Vibes', description: 'Relax and talk with friends.', emoji: '💜', listeners: 18, isOwner: false },
  ]
  const [rooms, setRooms] = useState(defaultRooms)

  useEffect(() => {
    if (!authUser) {
      setRooms(defaultRooms)
      return
    }
    const roomsRef = ref(db, 'rooms')
    const unsubscribe = onValue(roomsRef, snapshot => {
      if (!snapshot.exists()) {
        setRooms(defaultRooms)
        return
      }
      const sharedRooms = Object.entries(snapshot.val()).map(([id, room]) => ({
        id,
        ...room,
        isOwner: room.ownerUid === authUser.uid,
      }))
      setRooms(sharedRooms)
    }, error => {
      console.error('Room sync failed:', error)
      setNotice('Could not load shared rooms.')
    })
    return () => unsubscribe()
  }, [authUser])

  const [newRoomName, setNewRoomName] = useState('')
  const [newRoomDescription, setNewRoomDescription] = useState('')
  const [roomSearch, setRoomSearch] = useState('')


  const openChat = (friend) => {
    setSelectedFriend(friend)
    setPage('Chat')
  }

  const pairKey = (a, b) => [a, b].sort().join('/')

  useEffect(() => {
    if (!authUser?.uid) return
    const usersRef = ref(db, 'publicProfiles')
    return onValue(usersRef, snapshot => {
      const data = snapshot.val() || {}
      setUsers(Object.entries(data)
        .filter(([uid, item]) => uid !== authUser.uid && item?.displayName?.trim())
        .map(([uid, item]) => ({
          id: uid,
          name: item.displayName.trim(),
          photo: item.photoURL || '',
          country: item.country || '',
          city: item.city || '',
          color: 'avatar-2',
          status: 'Offline'
        })))
    }, error => console.error('Could not load users:', error))
  }, [authUser?.uid])

  useEffect(() => {
    if (!authUser?.uid) return
    const linksRef = ref(db, `friendLinks/${authUser.uid}`)
    return onValue(linksRef, snapshot => {
      const links = snapshot.val() || {}
      const list = Object.keys(links).map(uid => {
        const person = users.find(item => item.id === uid)
        return person || {
          id: uid,
          name: 'SAIMA AKHTAR Member',
          status: 'Offline',
          color: 'avatar-2'
        }
      })
      setFriends(list)
    }, error => console.error('Could not load friends:', error))
  }, [authUser?.uid, users])

  useEffect(() => {
    if (!authUser?.uid) return
    const inboxRef = ref(db, `friendRequests/${authUser.uid}`)
    return onValue(inboxRef, snapshot => {
      const data = snapshot.val() || {}
      setRequests(Object.entries(data).map(([uid, item]) => ({
        id: uid,
        name: item?.senderName || users.find(person => person.id === uid)?.name || 'SAIMA AKHTAR Member'
      })))
    }, error => console.error('Could not load requests:', error))
  }, [authUser?.uid, users])

  useEffect(() => {
    if (!authUser?.uid || !selectedFriend?.id) return
    const key = pairKey(authUser.uid, selectedFriend.id)
    const messagesRef = ref(db, `conversations/${key}/messages`)
    return onValue(messagesRef, snapshot => {
      const data = snapshot.val() || {}
      const list = Object.entries(data)
        .map(([id, item]) => ({ id, ...item }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      setChats(old => ({ ...old, [selectedFriend.id]: list }))
    }, error => console.error('Could not load messages:', error))
  }, [authUser?.uid, selectedFriend?.id])

  const sendMessage = async () => {
    const text = message.trim()
    if (!text || !selectedFriend?.id || !authUser?.uid) return

    try {
      const key = pairKey(authUser.uid, selectedFriend.id)
      await set(push(ref(db, `conversations/${key}/messages`)), {
        senderUid: authUser.uid,
        senderName: profile.displayName || authUser.email || 'Member',
        text,
        createdAt: Date.now()
      })
      setMessage('')
    } catch (error) {
      console.error('Message send failed:', error)
      setNotice('Could not send message. Please try again.')
    }
  }

  const addNotification = (title, body, icon = '🔔') => {
    setNotifications(old => [{
      id: Date.now() + Math.random(),
      title,
      body,
      icon,
      createdAt: new Date().toLocaleString(),
      read: false
    }, ...old].slice(0, 100))
  }

  const openNotifications = () => {
    setPage('Notifications')
    setSelectedFriend(null)
    setNotifications(old => old.map(item => ({ ...item, read: true })))
  }

  const acceptRequest = async (request) => {
    if (!authUser?.uid || !request?.id) return
    const myUid = authUser.uid
    const otherUid = request.id

    try {
      await set(ref(db, `friendLinks/${myUid}/${otherUid}`), true)
      await set(ref(db, `friendLinks/${otherUid}/${myUid}`), true)
      await remove(ref(db, `friendRequests/${myUid}/${otherUid}`))
      setNotice(`${request.name} is now your friend! 💗`)
      addNotification('Friend request accepted', `You and ${request.name} are now friends.`, '💗')
    } catch (error) {
      console.error('Could not accept request:', error)
      setNotice('Could not accept request. Please try again.')
    }
  }

  const sendRequest = async (person) => {
    if (!authUser?.uid || !person?.id) return
    if (friends.some(friend => friend.id === person.id)) {
      setNotice('You are already friends.')
      return
    }

    try {
      await set(ref(db, `friendRequests/${person.id}/${authUser.uid}`), {
        senderUid: authUser.uid,
        senderName: profile.displayName || authUser.email || 'SAIMA AKHTAR Member',
        createdAt: Date.now()
      })
      setNotice(`Friend request sent to ${person.name}!`)
    } catch (error) {
      console.error('Could not send request:', error)
      setNotice('Could not send request. Please try again.')
    }
  }

  const sendGift = (gift) => {
    const recipient = friends.find(friend => friend.id === giftRecipientUid)
    if (!recipient) {
      setNotice('Choose a friend first.')
      return
    }
    setNotice(`Gift delivery to ${recipient.name} is not active yet. Secure transfer setup is in progress.`)
  }


  const createRoom = async () => {
    const name = newRoomName.trim()
    if (!name) {
      setNotice('Please enter a room name.')
      return
    }
    if (!authUser) {
      setNotice('Please sign in first.')
      return
    }
    if (rooms.some(room => room.name.toLowerCase() === name.toLowerCase())) {
      setNotice('A room with this name already exists.')
      return
    }
    try {
      const newRoomRef = push(ref(db, 'rooms'))
      await set(newRoomRef, {
        name,
        description: newRoomDescription.trim() || 'Welcome to my room!',
        emoji: '💜',
        listeners: 0,
        ownerUid: authUser.uid,
        createdAt: Date.now(),
      })
      setNewRoomName('')
      setNewRoomDescription('')
      setNotice('Your room has been created!')
    } catch (error) {
      console.error('Room creation failed:', error)
      setNotice('Could not create room. Please try again.')
    }
  }

  const editRoom = async (room) => {
    if (!room.id || !room.isOwner) return
    const name = window.prompt('Enter room name:', room.name)
    if (name === null) return
    const description = window.prompt('Enter room description:', room.description)
    if (description === null) return
    const cleanName = name.trim()
    if (!cleanName) {
      setNotice('Room name cannot be empty.')
      return
    }
    if (rooms.some(item => item.id !== room.id && item.name.toLowerCase() === cleanName.toLowerCase())) {
      setNotice('A room with this name already exists.')
      return
    }
    try {
      await update(ref(db, `rooms/${room.id}`), {
        name: cleanName,
        description: description.trim() || 'Welcome to my room!',
        updatedAt: Date.now(),
      })
      if (activeRoom === room.name) setActiveRoom(cleanName)
      setNotice('Room updated successfully!')
    } catch (error) {
      console.error('Room update failed:', error)
      setNotice('Could not update room.')
    }
  }

  const deleteRoom = async (room) => {
    if (!room.id || !room.isOwner) return
    if (!window.confirm(`Delete "${room.name}"?`)) return
    try {
      await remove(ref(db, `rooms/${room.id}`))
      if (activeRoom === room.name) setActiveRoom(null)
      setNotice('Room deleted successfully!')
    } catch (error) {
      console.error('Room deletion failed:', error)
      setNotice('Could not delete room.')
    }
  }

  const nav = ['Home', 'Friends', 'Chat', 'Rooms', 'Profile']

  if (authLoading) {
    return <main className="app-shell auth-shell"><div className="auth-card">{t("Loading SAIMA AKHTAR...")}</div></main>
  }

  if (!authUser) {
    return (
      <main className="app-shell auth-shell">
        <section className="auth-card">
          <select className="language-select" aria-label="Choose language" value={language} onChange={e => changeLanguage(e.target.value)}>
            <option value="en">🇬🇧 English</option>
            <option value="ur">🇵🇰 اردو</option>
            <option value="bn">🇧🇩 বাংলা</option>
            <option value="my">🇲🇲 မြန်မာ</option>
          </select>
          <div className="auth-logo">♡</div>
          <small className="auth-eyebrow">YOUR LITTLE WORLD</small>
          <h1>{authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
          <p>{authMode === 'signup' ? 'Join SAIMA AKHTAR and make beautiful memories.' : 'Log in to continue to your little world.'}</p>
          <form onSubmit={handleAuth}>
            <label>{t("Email address")}</label>
            <input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="Enter your email" autoComplete="email" required />
            <label>{t("Password")}</label>
            <input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required />
            <button className="primary-btn auth-submit" type="submit" disabled={authBusy}>
              {authBusy ? 'Please wait...' : authMode === 'signup' ? 'Create account' : 'Log in'}
            </button>
          </form>
          {authMode === 'login' && (
            <button
              type="button"
              className="auth-switch forgot-password-btn"
              disabled={authBusy}
              onClick={handleForgotPassword}
            >
              🔑 FORGOT PASSWORD? RESET HERE
            </button>
          )}
          {authNotice && <div className="auth-notice">{authNotice}</div>}
          {authMode === 'login' && (
            <button
              type="button"
              className="auth-switch"
              disabled={authBusy}
              onClick={handleResendVerification}
            >
              {t("Resend Verification Email")}
            </button>
          )}
          <button className="auth-switch" onClick={() => {
            setAuthMode(authMode === 'signup' ? 'login' : 'signup')
            setAuthNotice('')
          }}>
            {authMode === 'signup' ? 'Already have an account? Log in' : "New here? Create an account"}
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell" dir={language === "ur" ? "rtl" : "ltr"}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">♡</span>
          <div><strong>SAIMA AKHTAR</strong><small>YOUR LITTLE WORLD</small></div>
        </div>
        <div className="topbar-actions">
          <select className="language-select" aria-label="Choose language" value={language} onChange={e => changeLanguage(e.target.value)}>
            <option value="en">🇬🇧 English</option>
            <option value="ur">🇵🇰 اردو</option>
            <option value="bn">🇧🇩 বাংলা</option>
            <option value="my">🇲🇲 မြန်မာ</option>
          </select>
          <button className="notification-bell" onClick={openNotifications} aria-label="Notifications">
            🔔
            {notifications.filter(item => !item.read).length > 0 &&
              <span>{notifications.filter(item => !item.read).length}</span>}
          </button>
          <div className="coin-pill">🪙 {coins.toLocaleString()}</div>
        </div>
      </header>

      <section className="content">
        <div className="country-love-banner">
          <span className="country-flag">🇵🇰</span>
          <span className="love-person">👦🏻</span>
          <span className="heart-gift">❤️</span>
          <span className="love-person">👧🏻</span>
        </div>
        {page === 'Home' && <>
          <div className="hero-card">
            <span className="eyebrow">{t("WELCOME TO YOUR WORLD")}</span>
            <h1>{t("A place made")}<br />with <em>love.</em></h1>
            <p>{t("Chat, make friends, share gifts and create beautiful memories together.")}</p>
            <button className="primary-btn" onClick={() => setPage('Chat')}>{t("Start chatting")} <span>→</span></button>
            <div className="hero-heart">♡</div>
          </div>
          <div className="section-heading"><div><small>{t("EXPLORE")}</small><h2>{t("Your space")}</h2></div><span>✦</span></div>
          <div className="feature-grid">
            {[['💬','Messages','Chat with friends','Chat'],['🎁','Gift Shop','Send lovely gifts','Gifts'],['🎙️','Voice Rooms','Talk together','Rooms'],['👥','Friends','Meet your people','Friends']].map(([icon,title,desc,target]) =>
              <button className="feature-card" key={title} onClick={() => setPage(target)}>
                <span className={title === 'Voice Rooms' ? 'feature-icon voice-feature-icon' : 'feature-icon'}>{title === 'Voice Rooms' ? <svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="voiceMic" x1="8" y1="3" x2="39" y2="45"><stop stopColor="#fff"/><stop offset=".45" stopColor="#e58ac4"/><stop offset="1" stopColor="#9675d6"/></linearGradient></defs><rect x="18" y="5" width="12" height="25" rx="6" fill="url(#voiceMic)" stroke="#fff" strokeWidth="1.5"/><path d="M12 22a12 12 0 0 0 24 0M24 34v7m-7 0h14" fill="none" stroke="#a66bb4" strokeWidth="3" strokeLinecap="round"/><path d="M21 10v12m6-12v12" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".8"/></svg> : icon}</span><strong>{title}</strong><small>{desc}</small>
              </button>
            )}
          </div>
          <div className="section-heading"><div><small>{t("YOUR PEOPLE")}</small><h2>{t("Online friends")}</h2></div><button className="text-btn" onClick={() => setPage('Friends')}>{t("See all →")}</button></div>
          <div className="friend-strip">{friends.filter(f => f.status === 'Online').slice(0, 4).map(friend =>
            <button className="friend" key={friend.id} onClick={() => openChat(friend)}>
              <div className="chat-avatar-wrap"><div className={`avatar ${friend.color}`}><img src={friend.photo} alt={friend.name} onError={e => { e.currentTarget.style.display = "none" }} /><span>{friend.name[0]}</span></div><span className={`status-dot ${friend.status === "Online" ? "is-online" : "is-away"}`} /></div><strong>{friend.name}</strong><small><i /> Online</small>
            </button>
          )}</div>
        </>}

        {page === 'Friends' && <>
          <div className="page-title"><small>{t("YOUR COMMUNITY")}</small><h1>Your <em>friends</em> ♡</h1><p>{t("Find your people and stay connected.")}</p></div>
          <input className="search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Search friends...")} />
          {requests.length > 0 && <div className="request-panel">
            <div className="section-heading"><div><small>{t("NEW CONNECTIONS")}</small><h2>Friend requests ({requests.length})</h2></div>💌</div>
            {requests.map(request => <div className="list-card" key={request.id}>
              <div className="avatar avatar-1">{request.name[0]}</div>
              <div className="list-info"><strong>{request.name}</strong><small>{t("Wants to be your friend")}</small></div>
              <button className="small-btn" onClick={() => acceptRequest(request)}>{t("Accept")}</button>
            </div>)}
          </div>}
          <div className="section-heading"><div><small>{t("YOUR PEOPLE")}</small><h2>All friends ({friends.length})</h2></div></div>
          {friends.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).map(friend =>
            <div className="list-card" key={friend.id}>
              <div className="chat-avatar-wrap"><div className={`avatar ${friend.color}`}>{friend.name[0]}</div><span className={`status-dot ${friend.status === "Online" ? "is-online" : "is-away"}`} /></div>
              <div className="list-info"><strong>{friend.name}</strong><small>{friend.status === 'Online' ? '● Online now' : '○ Away'}</small></div>
              <button className="small-btn" onClick={() => openChat(friend)}>{t("Message")}</button>
            </div>
          )}
          <div className="section-heading"><div><small>{t("DISCOVER")}</small><h2>{t("People you may know")}</h2></div></div>
          {users.filter(person =>
            person.name.toLowerCase().includes(search.toLowerCase()) &&
            !friends.some(friend => friend.id === person.id) &&
            !requests.some(request => request.id === person.id)
          ).map(person =>
            <div className="list-card" key={person.id}>
              <div className="avatar avatar-2">{person.name[0]}</div>
              <div className="list-info">
                <strong>{person.name}</strong>
                <small>{[person.city, person.country].filter(Boolean).join(', ') || t("New member")}</small>
              </div>
              <button className="small-btn" onClick={() => sendRequest(person)}>{t("Add friend +")}</button>
            </div>
          )}

        </>}

        {page === 'Chat' && <>
          {!selectedFriend ? <>
            <div className="page-title"><small>{t("STAY CONNECTED")}</small><h1>Your <em>messages</em></h1><p>{t("Your conversations, all in one place.")}</p></div>
            <input className="search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Search conversations...")} />
            {friends.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).map(friend => {
              const history = chats[friend.id] || []
              const last = history[history.length - 1]
              return <button className="list-card chat-list-card" key={friend.id} onClick={() => openChat(friend)}>
                <div className="chat-avatar-wrap"><div className={`avatar ${friend.color}`}>{friend.name[0]}</div><span className={`status-dot ${friend.status === "Online" ? "is-online" : "is-away"}`} /></div>
                <div className="list-info"><strong>{friend.name}</strong><small>{last?.text || 'Start a conversation'}</small></div>
                <span className="chat-arrow">›</span>
              </button>
            })}
            <button className="secondary-btn full-btn" onClick={() => setPage('Friends')}>＋ Find new friends</button>
          </> : <>
            <div className="chat-header">
              <button className="back-btn" onClick={() => setSelectedFriend(null)}>‹</button>
              <div className="chat-avatar-wrap"><div className={`avatar ${selectedFriend.color}`}><img src={selectedFriend.photo} alt={selectedFriend.name} onError={e => { e.currentTarget.style.display = "none" }} /><span>{selectedFriend.name[0]}</span></div><span className={`status-dot ${selectedFriend.status === "Online" ? "is-online" : "is-away"}`} /></div>
              <div className="list-info"><strong>{selectedFriend.name}</strong><small>{selectedFriend.status}</small></div>
              <span className="chat-heart">♡</span>
            </div>
            <div className="chat-date">TODAY · YOUR LITTLE WORLD</div>
            <div className="chat-window">
              {(chats[selectedFriend.id] || []).map((item, index) =>
                <div className={`bubble-wrap ${item.senderUid === authUser?.uid ? 'mine' : 'theirs'}`} key={index}>
                  {item.senderUid !== authUser?.uid && <div className={`message-avatar ${selectedFriend.color}`}><img src={selectedFriend.photo} alt="" onError={e => { e.currentTarget.style.display = "none" }} /><span>{selectedFriend.name[0]}</span></div>}
                  <div className="message-content"><small>{item.senderUid === authUser?.uid ? 'You' : item.senderName || selectedFriend.name}</small><div className="bubble">{item.text}</div></div>
                </div>
              )}
            </div>
            <div className="message-input">
              <input value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder={t("Write a lovely message...")} />
              <button onClick={sendMessage}>➤</button>
            </div>
            <button className="secondary-btn full-btn" onClick={() => setPage('Gifts')}>🎁 Send a gift</button>
          </>}
        </>}

        {page === 'Rooms' && <>
          {activeRoom ? <>
            <div className="page-title">
              <small>{t("LIVE VOICE ROOM")}</small>
              <h1>{activeRoom}</h1>
              <p>{t("Welcome to your little world.")}</p>
            </div>
            <div className="room-card">
              <div className="room-art">💜</div>
              <div className="list-info">
                <strong>{activeRoom}</strong>
                <small>{voiceStatus}</small>
              </div>
            </div>
            <div className="mic-count-options">
              {[5, 10, 15, 20, 25, 30].map(count => (
                <button key={count} className={micSeatCount === count ? 'mic-count-btn active' : 'mic-count-btn'} onClick={() => setMicSeatCount(count)}>{count}</button>
              ))}
            </div>
            <SeatGrid
              count={micSeatCount}
              seats={{
                0: { name: 'You', speaking: micOn },
                ...Object.fromEntries(
                  voiceParticipants.slice(0, micSeatCount - 1).map((participant, index) => [
                    index + 1,
                    {
                      name: participant.name || participant.identity,
                      speaking: participant.isSpeaking
                    }
                  ])
                )
              }}
              onSeatClick={(index) => {
                if (index === 0) toggleVoiceMicrophone()
                else if (voiceParticipants[index - 1]) {
                  const participant = voiceParticipants[index - 1]
                  setNotice(participant.name || participant.identity)
                } else {
                  setNotice('This microphone seat is empty.')
                }
              }}
            />
            <button className="secondary-btn full-btn" onClick={toggleVoiceMicrophone} disabled={voiceStatus !== 'Connected'}>{micOn ? '🎙️ Turn Mic Off' : '🎤 Take Mic'}</button>
            <button className="secondary-btn full-btn" style={{ marginTop: 10 }} onClick={() => { setActiveRoom(null); setMicOn(false) }}>← Back to Rooms</button>
            <button className="secondary-btn full-btn" style={{ marginTop: 10 }} onClick={() => setPage('Gifts')}>🎁 Gift Shop</button>
          </> : <>
            <div className="page-title"><small>{t("LET'S TALK")}</small><h1>Voice <em>rooms</em></h1><p>{t("Join a room and enjoy the moment.")}</p></div>
            <div style={{ padding: 16, marginBottom: 18, borderRadius: 18, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="section-heading">
                <div><small>{t("YOUR OWN SPACE")}</small><h2>{t("Create a room")}</h2></div>
                <span>＋</span>
              </div>
              <input className="search-input" value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder={t("Enter room name...")} maxLength={30} />
              <input className="search-input" style={{ marginTop: 10 }} value={newRoomDescription} onChange={e => setNewRoomDescription(e.target.value)} placeholder={t("Room description (optional)...")} maxLength={80} />
              <button className="primary-btn" style={{ width: '100%', marginTop: 12 }} onClick={createRoom}>＋ Create Room</button>
            </div>
            <input
              className="search-input"
              value={roomSearch}
              onChange={e => setRoomSearch(e.target.value)}
              placeholder={t("Search rooms...")}
              style={{ marginBottom: 14 }}
            />
            {rooms.filter(room =>
              room.name.toLowerCase().includes(roomSearch.trim().toLowerCase()) ||
              room.description.toLowerCase().includes(roomSearch.trim().toLowerCase())
            ).map(room =>
              <div className="room-card" key={room.name}>
                <div className="room-art">{room.emoji}</div>
                <div className="list-info">
                  <strong>{room.name}</strong>
                  <small>{room.description}</small>
                  <small><span className="room-mic-icon voice-feature-icon" aria-hidden="true"><ModernMic /></span>{room.listeners} people listening</small>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button className="small-btn" onClick={() => { setActiveRoom(room.name); setMicOn(false) }}>{t("Join")}</button>
                  {room.isOwner && <>
                    <button className="small-btn" onClick={() => editRoom(room)}>{t("Edit")}</button>
                    <button className="small-btn" onClick={() => deleteRoom(room)}>{t("Delete")}</button>
                  </>}
                </div>
              </div>
            )}
          </>}
        </>}

        {page === 'Gifts' && <>
          <div className="page-title"><small>{t("SHARE SOME LOVE")}</small><h1>Gift <em>shop</em></h1><p>{t("Little surprises, big smiles.")}</p></div>
          <div className="gift-recipient-picker">
            <div className="section-heading"><div><small>CHOOSE YOUR FRIEND</small><h2>Send a gift to</h2></div></div>
            {friends.length === 0 ? <p className="gift-no-friends">Add a friend before choosing a gift.</p> : (
              <div className="gift-friend-grid">
                {friends.map(friend => (
                  <button type="button" key={friend.id} aria-pressed={giftRecipientUid === friend.id} className={giftRecipientUid === friend.id ? 'gift-friend-card is-selected' : 'gift-friend-card'} onClick={() => setGiftRecipientUid(friend.id)}>
                    <span className="gift-friend-avatar">
                      {friend.photo && <img src={friend.photo} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />}
                      <span>{(friend.name || 'F')[0].toUpperCase()}</span>
                    </span>
                    <strong>{friend.name}</strong>
                    <small>{giftRecipientUid === friend.id ? 'Selected ✓' : 'Tap to select'}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="gift-catalog">{giftCategories.map(category =>
            <section className="gift-category" key={category.name}>
              <h2>{category.name}</h2>
              <div className="gift-grid">{category.gifts.map(gift =>
                <div className="gift-card" key={gift.name}>
                  <span>{gift.emoji}</span>
                  <strong>{gift.name}</strong>
                  <small>🪙 {gift.price.toLocaleString()}</small>
                  <button className="small-btn" disabled={!giftRecipientUid} onClick={() => sendGift(gift)}>{t("Send")}</button>
                </div>
              )}</div>
            </section>
          )}</div>
        </>}

        {page === 'Notifications' && <>
          <div className="page-title">
            <small>{t("YOUR UPDATES")}</small>
            <h1>Your <em>{t("notifications")}</em> 🔔</h1>
            <p>{t("All your latest activity in one place.")}</p>
          </div>
          <div className="notification-toolbar">
            <strong>{notifications.length} notifications</strong>
            {notifications.length > 0 &&
              <button className="text-btn" onClick={() => setNotifications([])}>{t("Clear all")}</button>}
          </div>
          {notifications.length === 0 ? (
            <div className="notification-empty">
              <span>🔔</span>
              <strong>{t("You're all caught up!")}</strong>
              <small>{t("New updates will appear here.")}</small>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.map(item => (
                <div className={`notification-item ${item.read ? 'is-read' : 'is-unread'}`} key={item.id}>
                  <span className="notification-icon">{item.icon}</span>
                  <div className="notification-copy">
                    <strong>{item.title}</strong>
                    <p>{item.body}</p>
                    <small>{item.createdAt}</small>
                  </div>
                  {!item.read && <span className="notification-unread-dot" />}
                </div>
              ))}
            </div>
          )}
        </>}

        {page === 'Profile' && <>
          <div className="profile-card">
            <label className="profile-avatar profile-avatar-upload">
              {profile.photoURL ? <img src={profile.photoURL} alt="Profile" /> : (profile.displayName || authUser?.email || 'U')[0].toUpperCase()}
              <span className="profile-photo-edit">📷</span>
              <input type="file" accept="image/*" hidden onChange={async e => {
                const file = e.target.files?.[0]
                if (!file || !authUser?.uid) return
                if (!file.type.startsWith('image/')) {
                  alert('Please select an image.')
                  e.target.value = ''
                  return
                }
                try {
                  const image = new Image()
                  const source = URL.createObjectURL(file)
                  image.src = source
                  await new Promise((resolve, reject) => {
                    image.onload = resolve
                    image.onerror = reject
                  })
                  const scale = Math.min(1, 480 / Math.max(image.width, image.height))
                  const canvas = document.createElement('canvas')
                  canvas.width = Math.round(image.width * scale)
                  canvas.height = Math.round(image.height * scale)
                  const context = canvas.getContext('2d')
                  context.drawImage(image, 0, 0, canvas.width, canvas.height)
                  URL.revokeObjectURL(source)
                  const photoURL = canvas.toDataURL('image/jpeg', 0.65)
                  if (photoURL.length > 350000) {
                    alert('This image is still too large. Please choose a smaller image.')
                    e.target.value = ''
                    return
                  }
                  setProfile(old => ({ ...old, photoURL }))
                  alert('Profile photo saved.')
                } catch (error) {
                  console.error('Photo processing failed:', error)
                  alert('Could not process this image.')
                }
                e.target.value = ''
              }} />
            </label>
            <small>{t("YOUR PROFILE")}</small>
            <h1>{profile.displayName || 'Your Name'}</h1>
            <p>{authUser?.email || 'Your account'} · Making memories ♡</p>
            <div className="profile-stats">
              <div><strong>{friends.length}</strong><small>{t("Friends")}</small></div>
              <div><strong>{coins.toLocaleString()}</strong><small>{t("Coins")}</small></div>
              <div><strong>VIP 0</strong><small>{t("Membership")}</small></div>
            </div>
          </div>

          <div className="section-heading"><div><small>{t("ABOUT YOU")}</small><h2>{t("Personal Information")}</h2></div>♡</div>
          <div className="request-panel" style={{ padding: 16 }}>
            <label>{t("Display Name")}</label>
            <input className="search-input" value={profile.displayName} onChange={e => setProfile(old => ({ ...old, displayName: e.target.value }))} placeholder={t("Enter your name")} maxLength={30} />
            <label>{t("Age")}</label>
            <input className="search-input" type="number" min="13" max="100" value={profile.age} onChange={e => setProfile(old => ({ ...old, age: e.target.value }))} placeholder={t("Enter your age")} />
            <label>{t("Country")}</label>
            <select
  className="search-input"
  value={profile.country}
  onChange={e => setProfile(old => ({ ...old, country: e.target.value }))}
>
  <option value="">Select your country</option>
  {profile.country && !COUNTRIES.some(c => c.name === profile.country) && (
    <option value={profile.country}>{profile.country}</option>
  )}
  {COUNTRIES.map(c => (
    <option key={c.name} value={c.name}>{c.flag} {c.name}</option>
  ))}
</select>
            <label>{t("City")}</label>
            <input className="search-input" value={profile.city} onChange={e => setProfile(old => ({ ...old, city: e.target.value }))} placeholder={t("Enter your city")} maxLength={40} />
          </div>

          <div className="section-heading"><div><small>{t("YOUR SPECIAL PEOPLE")}</small><h2>{t("Besties & Family (10)")}</h2></div>💗</div>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>{t("Choose your own relationships. All ten spaces are optional.")}</p>
          <div className="relationships-grid">
            {profile.relationships.map((person, index) => (
              <div className="relationship-slot" key={index}>
                <div className="relationship-circle">
                  {person.name ? person.name[0].toUpperCase() : index + 1}
                </div>
                <small className="relationship-number">{index + 1}</small>
                <select className="relationship-type" value={person.type} onChange={e => updateRelationship(index, 'type', e.target.value)}>
                  <option value="Bestie">{t("Bestie")}</option>
                  <option value="Sister">{t("Sister")}</option>
                  <option value="Brother">{t("Brother")}</option>
                </select>
                <input className="relationship-name" value={person.name} onChange={e => updateRelationship(index, 'name', e.target.value)} placeholder={t("Name")} maxLength={30} />
              </div>
            ))}
          </div>

          <button className="secondary-btn full-btn" onClick={() => setPage('Gifts')}>🎁 Open Gift Shop</button>
          <button className="secondary-btn full-btn" onClick={() => signOut(auth)}>{t("Log out")}</button>
        </>}
      </section>

      {notice && <button className="notice" onClick={() => setNotice('')}>{notice} · Tap to close</button>}

      <nav className="bottom-nav">{nav.map((item, i) =>
        <button key={item} className={page === item ? 'active' : ''} onClick={() => { setPage(item); setSelectedFriend(null); setSearch('') }}>
          <span>{['⌂','♡','▤','♫','◎'][i]}</span><small>{t(item)}</small>
        </button>
      )}</nav>
    </main>
  )
}

export default App
