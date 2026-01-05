
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { google } = require('googleapis');
const nodemailer = require('nodemailer');

admin.initializeApp();

// Cấu hình OAuth2 cho Gmail API
// Bạn nên lưu các giá trị này trong Firebase Functions Config hoặc Secret Manager
const GMAIL_CLIENT_ID = functions.config().gmail.client_id;
const GMAIL_CLIENT_SECRET = functions.config().gmail.client_secret;
const GMAIL_REFRESH_TOKEN = functions.config().gmail.refresh_token;
const GMAIL_USER = functions.config().gmail.user; // Email gửi đi

const OAuth2 = google.auth.OAuth2;
const oauth2Client = new OAuth2(
  GMAIL_CLIENT_ID,
  GMAIL_CLIENT_SECRET,
  "https://developers.google.com/oauthplayground"
);

oauth2Client.setCredentials({
  refresh_token: GMAIL_REFRESH_TOKEN
});

/**
 * Hàm gửi email sử dụng Nodemailer kết hợp Gmail API OAuth2
 */
async function sendNotificationEmail(customerData) {
  const accessToken = await oauth2Client.getAccessToken();

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      type: 'OAuth2',
      user: GMAIL_USER,
      clientId: GMAIL_CLIENT_ID,
      clientSecret: GMAIL_CLIENT_SECRET,
      refreshToken: GMAIL_REFRESH_TOKEN,
      accessToken: accessToken.token
    }
  });

  const totalAmount = customerData.weeklyData.reduce((acc, w) => acc + w.software + w.server + w.maintenance, 0);
  const formattedAmount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount);

  const mailOptions = {
    from: `"KAS TECHNOLOGY" <${GMAIL_USER}>`,
    to: customerData.email || 'khachhang@example.com', // Giả định có trường email trong doc
    subject: `[THÔNG BÁO] Gia hạn dịch vụ - Khách hàng: ${customerData.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #4F46E5;">Kính gửi Quý khách hàng ${customerData.name},</h2>
        <p>Đây là thông báo tự động từ hệ thống quản trị dịch vụ của <b>KAS TECHNOLOGY</b>.</p>
        <p>Chúng tôi trân trọng thông báo gói dịch vụ của Quý khách sẽ hết hạn vào ngày <b>${customerData.expiryDate}</b> (còn đúng 15 ngày).</p>
        <div style="background-color: #F3F4F6; padding: 15px; border-radius: 8px; border-left: 4px solid #4F46E5;">
          <p style="margin: 0;"><b>Chi tiết giá trị gia hạn dự kiến:</b> ${formattedAmount}</p>
        </div>
        <p>Để đảm bảo dịch vụ không bị gián đoạn, Quý khách vui lòng hoàn tất thủ tục gia hạn trước ngày hết hạn nêu trên.</p>
        <p>Nếu Quý khách đã thanh toán hoặc có bất kỳ thắc mắc nào, vui lòng liên hệ với phụ trách trực tiếp (<b>Vân</b>) hoặc phản hồi lại email này.</p>
        <br>
        <p>Trân trọng,</p>
        <p><b>Đội ngũ KAS TECHNOLOGY</b></p>
        <hr style="border: none; border-top: 1px solid #EEE;">
        <p style="font-size: 12px; color: #999;">Đây là email tự động, vui lòng không trả lời trực tiếp vào địa chỉ này nếu không cần thiết.</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Scheduled Function chạy lúc 8:00 AM mỗi ngày (giờ hệ thống thường là UTC, cần chỉnh cron phù hợp)
 * '0 8 * * *' chạy vào 8h sáng hàng ngày
 */
exports.dailyExpiryCheck = functions.pubsub.schedule('0 8 * * *')
  .timeZone('Asia/Ho_Chi_Minh')
  .onRun(async (context) => {
    const db = admin.firestore();
    
    // Tính toán ngày mục tiêu (Hôm nay + 15 ngày)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 15);
    const targetDateString = targetDate.toISOString().split('T')[0]; // Định dạng YYYY-MM-DD

    console.log(`Đang quét các hợp đồng hết hạn vào ngày: ${targetDateString}`);

    try {
      const snapshot = await db.collection('customers')
        .where('expiryDate', '==', targetDateString)
        .get();

      if (snapshot.empty) {
        console.log('Không có khách hàng nào hết hạn vào ngày này.');
        return null;
      }

      const tasks = [];
      snapshot.forEach(doc => {
        const customerData = doc.data();
        console.log(`Gửi email cho: ${customerData.name}`);
        tasks.push(sendNotificationEmail(customerData));
      });

      await Promise.all(tasks);
      console.log(`Đã gửi thành công ${tasks.length} email thông báo.`);
      return null;
    } catch (error) {
      console.error('Lỗi khi thực thi hàm dailyExpiryCheck:', error);
      return null;
    }
  });
