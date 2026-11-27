import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Подключаемся по ссылке из файла .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB подключена: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Ошибка подключения к MongoDB: ${error.message}`);
    process.exit(1); // Остановка сервера при ошибке БД
  }
};