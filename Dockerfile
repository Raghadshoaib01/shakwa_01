# استخدم نسخة Node الرسمية
FROM node:20-alpine

# مجلد العمل داخل الكونتينر
WORKDIR /app

# انسخ ملفات package.json و package-lock.json فقط
COPY package*.json ./

# ثبّت التبعيات
RUN npm install

# انسخ باقي ملفات المشروع
COPY . .

# افتح البورت 3000
EXPOSE 3000

# شغّل NestJS في وضع التطوير (watch mode)
CMD ["npm", "run", "start:dev"]
