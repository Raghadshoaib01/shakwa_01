import { Injectable,Logger } from '@nestjs/common';
import { RedisService } from 'src/redis/redis.service';
import * as sgMail from '@sendgrid/mail';
import { Redis } from 'ioredis';

@Injectable()
export class OtpService {
    private readonly logger = new Logger(OtpService.name);

  constructor(
    private redis: RedisService) {
      // تهيئة الـ API Key مباشرة عند إنشاء الخدمة
           sgMail.setApiKey (process.env.SENDGRID_API_KEY)
  }


//  توليد وإرسال OTP مع إدارة الـ cooldown بشكل ودّي
async generateOtp(email: string): Promise<{ success: boolean; message: string; otp?: string }> {
  // توليد كود OTP مكون من 6 أرقام
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // حفظ OTP في Redis لمدة 5 دقائق
await this.redis.set(`otp:${email}`, otp, 300);

  // إرسال OTP عبر SendGrid
  await this.sendOtp(email, otp);

  return {
    success: true,
    message: 'OTP has been successfully sent to your email.',
    otp, // اختياري، يمكن حذفه إذا لم ترغب بإرجاعه
  };
}


   async sendOtp(email: string, code: string) {
    console.log('real mail test')
      const msg = {
      to: email,
      //from: 'yazansamer963@gmail.com', // أي إيميل معتمد في SendGrid
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: 'Verification Code (OTP)',
      text: `Your verification code is: ${code} (valid for 5 minutes)`,
      html: `
        <p>Hello 👋</p>
        <p>Your verification code is:</p>
        <h2 style="color:blue; font-size:28px; letter-spacing:3px">${code}</h2>
        <p>It is valid for <b>5 minutes only</b>.</p>
      `,
    };
 try {
      const res = await sgMail.send(msg);
      this.logger.log(`SendGrid: OTP sent to ${email}`);
      return res;
    } catch (err) {
      this.logger.error('SendGrid error: ' + (err?.message || err));
      throw new Error('Failed to send OTP (SendGrid)');
    }
  }
  
  // // 2) Send OTP via email/SMS
  // async sendOtp(email: string, code: string) {
  //   // هنا يتم إرسال الكود عن طريق email أو sms
  //   console.log(`Sending OTP ${code} to ${email}`);
  //   // يمكن ربطه بخدمة فعلية لاحقًا
  // }
  
  //3) منع إرسال OTP بشكل متكرر (Cooldown)
  async canSendOtp(email: string): Promise<boolean> {
    const key = `otp:${email}:cooldown`;
    const exists = await this.redis.get(key);
    console.log("Cooldown value:", exists);
 if (exists) {
    const ttl = await this.redis.ttl(key);
    console.log("Cooldown TTL:", ttl);
    return false;
  }
await this.redis.set(key, '1', 30);
    return true;
  }
  
  async verifyOtp(email: string, code: string) {
  const key = `otp:${email}`;
  const stored = await this.redis.get(key);

  if (!stored) {return 'expired'; }
  if (stored !== code) {return false;}

  return true;
}

async deleteOtp(email: string) {
  return this.redis.del(`otp:${email}`);
}


}
