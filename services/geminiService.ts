
import { GoogleGenAI } from "@google/genai";
import { Customer } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Fix: Aggregate software, server, and maintenance fees from weeklyData as softwareFee, serverFee, and weeklyMaintenance don't exist on Customer.
export const analyzeCustomers = async (customers: Customer[]): Promise<string> => {
  try {
    const prompt = `
      Hãy phân tích dữ liệu khách hàng của KAS TECHNOLOGY và đưa ra tóm tắt chiến lược:
      Dữ liệu tài chính bao gồm: Phí phần mềm (cố định), Phí máy chủ (cố định) và Phí bảo trì 4 tuần gần nhất.
      
      Dữ liệu:
      ${JSON.stringify(customers.map(c => ({
        name: c.name,
        expiry: c.expiryDate,
        status: c.status,
        software: c.weeklyData.reduce((sum, w) => sum + w.software, 0),
        server: c.weeklyData.reduce((sum, w) => sum + w.server, 0),
        maintenance: c.weeklyData.reduce((sum, w) => sum + w.maintenance, 0)
      })), null, 2)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Không có phản hồi từ AI.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Lỗi khi phân tích dữ liệu.";
  }
};

// Fix: Calculate total amount by summing all weekly costs instead of using non-existent properties.
export const draftReminder = async (customer: Customer): Promise<string> => {
  try {
    const total = customer.weeklyData.reduce((acc, w) => acc + w.software + w.server + w.maintenance, 0);
    const formattedTotal = new Intl.NumberFormat('vi-VN').format(total);
    
    const prompt = `
      Soạn THÔNG BÁO GIA HẠN DỊCH VỤ chuyên nghiệp cho khách hàng: ${customer.name}.
      Thông tin: Hết hạn ${customer.expiryDate}, Tổng tiền cần đóng ${formattedTotal} VNĐ.
      Cấu trúc mẫu chuẩn: Tiêu đề trang trọng, Lời chào, Thông báo hết hạn, Bảng phí chi tiết, Thông tin chuyển khoản (Techcombank 1903 4567 8901 02), Lời cảm ơn.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Không thể tạo bản nháp.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Lỗi AI: Không thể soạn thông báo lúc này.";
  }
};
