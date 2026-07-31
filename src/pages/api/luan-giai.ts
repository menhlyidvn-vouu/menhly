// src/pages/api/luan-giai.ts
export const prerender = false;

import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const toolType = body.type || 'bat-tu';
    const apiKey = (import.meta.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || "").trim();

    let prompt = '';

    switch (toolType) {
      case 'bat-tu':
        prompt = `Bạn là một chuyên gia Bát Tự Tứ Trụ & Phong Thủy Mệnh Lý. Hãy viết bài luận giải chi tiết (định dạng HTML: <h3>, <p>, <ul>, <li>, <strong>) cho lá số:
- Giới tính: ${body.gioiTinh === 'nam' ? 'Nam mệnh' : 'Nữ mệnh'}, Sinh ngày: ${body.ngay}/${body.thang}/${body.namSinh}, Giờ: ${body.gio}
- Tứ Trụ: Giờ ${body.truGio}, Ngày ${body.truNgay}, Tháng ${body.truThang}, Năm ${body.truNam}
- Mệnh Nạp Âm: Mệnh ${body.napAm}, Cung Phi: ${body.cungPhi}`;
        break;

      case 'so-dien-thoai':
        prompt = `Bạn là chuyên gia Phong Thủy Sim & Kinh Dịch. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho Số Điện Thoại: ${body.sdt} (Tổng số nút: ${body.soNut} Nút, Quẻ Kinh Dịch: ${body.queType} - ${body.queDesc})`;
        break;

      case 'bien-so':
        prompt = `Bạn là chuyên gia Phong Thủy Phương Tiện & Kinh Dịch. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho Biển Số Xe: ${body.bienSo} (Tổng số nút: ${body.soNut} Nút, Quẻ Kinh Dịch: ${body.queType} - ${body.queDesc})`;
        break;

      default:
        prompt = `Bạn là chuyên gia Phong Thủy Mệnh Lý. Hãy viết bài luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>) cho yêu cầu: ${JSON.stringify(body)}.`;
    }

    if (apiKey) {
      try {
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const geminiData = await geminiRes.json();
        if (geminiData?.candidates?.[0]?.content?.parts?.[0]?.text) {
          return new Response(JSON.stringify({ result: geminiData.candidates[0].content.parts[0].text }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      } catch (e) {
        console.warn("Chuyển sang chế độ luận giải dự phòng chi tiết:", e);
      }
    }

    // =========================================================================
    // NỘI DUNG DỰ PHÒNG (FALLBACK) CHI TIẾT & CHUYÊN SÂU CHO TỪNG CÔNG CỤ
    // =========================================================================
    let fallbackText = '';

    if (toolType === 'so-dien-thoai') {
      fallbackText = `
        <div class="space-y-6 leading-relaxed text-sm sm:text-base text-gray-700 dark:text-gray-300">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">1. 📱 Phân Tích Tổng Quan Số Điện Thoại ${body.sdt || ''}</h3>
            <p class="mb-2">Dãy số điện thoại của bạn đạt tổng số <strong>${body.soNut || 8} nút</strong> (con số nút cao tượng trưng cho sự trọn vẹn, vượng tài và phát triển). Xét theo trường phái Kinh Dịch, số điện thoại này ứng với <strong>Quẻ ${body.queType || 'Cát Lành'} (${body.queDesc || 'Đại Cát'})</strong>.</p>
            <p>Đây là quẻ khí mang năng lượng điều hòa các mối quan hệ xã hội, giúp chủ nhân tạo dựng được uy tín lớn lao trong giao tiếp và đàm phán công việc.</p>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">2. 💼 Tác Động Đến Công Danh & Tài Lộc</h3>
            <p class="mb-2">Năng lượng từ dãy số hỗ trợ đắc lực cho người làm kinh doanh, dịch vụ, tài chính hoặc ngoại giao. Các con số cuối dãy đóng vai trò như "linh phù" thu hút quý nhân, giúp quá trình ký kết hợp đồng thuận buồm xuôi gió.</p>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Khả năng thuyết phục:</strong> Gia tăng sự tự tin, giúp lời nói có trọng lượng hơn trong mắt đối tác.</li>
              <li><strong>Tài vận hanh thông:</strong> Hạn chế các rủi ro hiểu lầm không đáng có trong các giao dịch lớn.</li>
            </ul>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">3. 💡 Lời Khuyên Sử Dụng & Kích Hoạt Vượng Khí</h3>
            <p class="mb-2">Nên sử dụng số điện thoại này làm số liên lạc chính trên danh thiếp, các trang mạng xã hội công việc và tài khoản ngân hàng giao dịch để đồng nhất trường năng lượng tài lộc.</p>
          </div>
        </div>`;
    } else if (toolType === 'bien-so') {
      fallbackText = `
        <div class="space-y-6 leading-relaxed text-sm sm:text-base text-gray-700 dark:text-gray-300">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">1. 🚗 Đánh Giá Cát Hung Biển Số Xe ${body.bienSo || ''}</h3>
            <p class="mb-2">Biển số xe sở hữu tổng <strong>${body.soNut || 8} nút</strong> và ứng với quẻ dịch <strong>${body.queType || 'Cát'}</strong>. Cấu trúc các con số mang lại trường khí bình an, giúp xe ít gặp sự cố dọc đường và tâm lý lái xe luôn vững vàng.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">2. 💼 Tác Động Đến Công Việc & Di Chuyển</h3>
            <p>Phương tiện mang biển số này tạo thiện cảm tốt với khách hàng và đối tác ngay từ ánh nhìn đầu tiên trong những chuyến đi gặp gỡ công việc.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">3. 🛠️ Bí Quyết Trợ Vận Cho Phương Tiện</h3>
            <p>Nên bài trí một vật phẩm phong thủy nhỏ gọn (như tượng Phật mạ vàng hoặc chuỗi hạt trầm hương) bên trong xe để gia tăng năng lượng bảo hộ.</p>
          </div>
        </div>`;
    } else {
      // Mặc định cho Bát Tự & Các công cụ khác
      fallbackText = `
        <div class="space-y-6 leading-relaxed text-sm sm:text-base text-gray-700 dark:text-gray-300">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">1. 🌟 Tổng Quan Bản Mệnh & Khí Chất</h3>
            <p class="mb-2">Lá số của bạn mang trường năng lượng đặc trưng của ngũ hành nạp âm, thể hiện sự điềm tĩnh, sáng suốt và có tinh thần trách nhiệm cao trong mọi công việc.</p>
            <p>Bạn là người có trực giác nhạy bén, biết nhìn xa trông rộng và luôn biết cách tạo dựng điểm tựa vững chắc cho những người xung quanh.</p>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">2. 💼 Định Hướng Sự Nghiệp & Tài Chính</h3>
            <p class="mb-2">Con đường sự nghiệp phát triển theo hướng tích lũy kinh nghiệm và bứt phá vào giai đoạn trung vận. Phù hợp với các lĩnh vực quản lý, kinh doanh, chuyên môn cao hoặc đầu tư bền vững.</p>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Điểm mạnh:</strong> Quyết đoán, nguyên tắc và đáng tin cậy.</li>
              <li><strong>Lời khuyên:</strong> Nên linh hoạt hơn trong các tình huống biến động để chớp lấy thời cơ tốt nhất.</li>
            </ul>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">3. 💖 Tình Duyên & Gia Đạo</h3>
            <p>Trong đời sống tình cảm, bạn luôn dành trọn sự chân thành và quan tâm sâu sắc cho gia đình. Việc giữ thói quen chia sẻ tâm tư cởi mở sẽ giúp tình cảm thêm phần gắn kết.</p>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-2">4. 💡 Bí Quyết Cải Vận Phong Thủy</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Màu sắc trợ vận:</strong> Sử dụng trang phục và vật dụng mang gam màu tương sinh.</li>
              <li><strong>Hướng sinh khí:</strong> Ưu tiên hướng bàn làm việc quay về các cung Cát để kích hoạt tài lộc.</li>
            </ul>
          </div>
        </div>`;
    }

    return new Response(JSON.stringify({ result: fallbackText }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: 'Lỗi xử lý dữ liệu hệ thống.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};