// src/pages/api/luan-giai.ts
export const prerender = false;

import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();

    // =========================================================================
    // 0. BẢO MẬT: KIỂM TRA YÊU CẦU ĐĂNG NHẬP
    // =========================================================================
    if (!body.isLoggedIn) {
      return new Response(
        JSON.stringify({
          error: 'AUTH_REQUIRED',
          result: `
            <div class="text-center p-8 bg-amber-50/80 dark:bg-gray-900/80 rounded-3xl border border-amber-500/30 shadow-lg space-y-4">
              <div class="text-4xl">🔒</div>
              <h3 class="text-xl font-black text-gray-900 dark:text-white">Yêu Cầu Đăng Nhập</h3>
              <p class="text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                Vui lòng đăng nhập tài khoản để xem bài luận giải chi tiết từ <strong>Thầy Mệnh Lý AI Engine</strong>.
              </p>
              <button 
                onclick="window.openAuthModal && window.openAuthModal()" 
                class="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 rounded-xl shadow-md text-sm transition-all cursor-pointer"
              >
                🔑 Đăng Nhập Hoặc Đăng Ký Ngay
              </button>
            </div>
          `
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const toolType = body.type || 'bat-tu';
    const apiKey = (import.meta.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || "").trim();

    // =========================================================================
    // 1. TẠO PROMPT AI TƯƠNG ỨNG VỚI TẤT CẢ 12 CÔNG CỤ
    // =========================================================================
    let prompt = '';

    switch (toolType) {
      case 'bat-tu':
        prompt = `Bạn là một chuyên gia Bát Tự Tứ Trụ & Phong Thủy Mệnh Lý. Hãy viết bài luận giải chi tiết (định dạng HTML: <h3>, <p>, <ul>, <li>, <strong>) cho lá số:
- Giới tính: ${body.gioiTinh === 'nam' ? 'Nam mệnh' : 'Nữ mệnh'}, Sinh ngày: ${body.ngay}/${body.thang}/${body.namSinh}, Giờ: ${body.gio}
- Tứ Trụ: Giờ ${body.truGio}, Ngày ${body.truNgay}, Tháng ${body.truThang}, Năm ${body.truNam}
- Mệnh Nạp Âm: Mệnh ${body.napAm}, Cung Phi: ${body.cungPhi}

Yêu cầu cấu trúc bài luận giải:
1. 🌟 **Tổng Quan Bản Mệnh & Tính Cách**: Phân tích sự tương tác giữa 4 Trụ và Nạp âm.
2. 💼 **Sự Nghiệp & Tài Lộc**: Định hướng ngành nghề phù hợp, chiến lược phát triển tài chính.
3. 💖 **Tình Duyên & Gia Đạo**: Đặc điểm đường tình duyên, cách cân bằng tình cảm.
4. 💡 **Bí Quyết Cải Vận Phong Thủy**: Các hành động thực tế (màu sắc, hướng bàn làm việc, thói quen).`;
        break;

      case 'so-dien-thoai':
        prompt = `Bạn là chuyên gia Phong Thủy Sim & Kinh Dịch. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho Số Điện Thoại: ${body.sdt}
- Tổng số nút: ${body.soNut} Nút
- Quẻ Kinh Dịch số ${body.queIndex}: Quẻ ${body.queType} (${body.queDesc})

Yêu cầu cấu trúc:
1. 📱 **Ý Nghĩa Phong Thủy Sim ${body.sdt}**: Phân tích con số & Quẻ Kinh Dịch.
2. 💼 **Tác Động Đến Công Danh & Tài Lộc**: Hỗ trợ giao tiếp, kinh doanh, đối ngoại ra sao.
3. 💡 **Lời Khuyên Sử Dụng**: Đối tượng phù hợp và cách kích hoạt năng lượng tích cực.`;
        break;

      case 'bien-so':
        prompt = `Bạn là chuyên gia Phong Thủy Phương Tiện & Kinh Dịch. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho Biển Số Xe: ${body.bienSo}
- Tổng số nút: ${body.soNut} Nút
- Quẻ Kinh Dịch số ${body.queIndex}: Quẻ ${body.queType} (${body.queDesc})

Yêu cầu cấu trúc:
1. 🚗 **Tài Lộc & Bình An Trục Đường**: Cát hung khi đi lại, trường khí phương tiện.
2. 💼 **Tác Động Đến Công Việc**: Hỗ trợ hình ảnh cá nhân, ngoại giao kinh doanh.
3. 💡 **Bí Quyết Cải Vận Cho Xe**: Màu sắc nội thất, vật phẩm may mắn trên xe.`;
        break;

      case 'con-so-may-man':
        prompt = `Bạn là chuyên gia Phong Thủy Con Số & Ngũ Hành. Hãy viết bài luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) phân tích các con số may mắn ${body.mainNums} cho người sinh ngày ${body.ngay}/${body.thang}/${body.namSinh} (Mệnh ${body.napAm}, Cung ${body.cungPhi}).
Yêu cầu cấu trúc:
1. 🎯 **Ý Nghĩa Các Con Số May Mắn ${body.mainNums}**: Cơ sở Tương Sinh Ngũ Hành.
2. 💡 **Ứng Dụng Con Số Vào Đời Sống**: Chọn số tài khoản, số sim, số nhà/tầng.
3. ⚠️ **Con Số Nên Hạn Chế**: Phân tích con số kỵ (${body.ky}).`;
        break;

      case 'cung-menh':
        prompt = `Bạn là chuyên gia Phong Thủy Bát Trạch. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho gia chủ sinh năm ${body.namSinh} (${body.gioiTinh === 'nam' ? 'Nam' : 'Nữ'}):
- Can Chi: ${body.canChi}, Mệnh Nạp Âm: Mệnh ${body.napAm}
- Cung Phi: ${body.cungPhi}, Hành ${body.element}, Hướng Cát Chánh: Hướng ${body.direction}

Yêu cầu cấu trúc:
1. 🏛️ **Phân Tích Cung Phi Bát Trạch & Niên Mệnh**: Đặc tính Bát Trạch gia chủ.
2. 🧭 **Các Hướng Cát Khuyên Dùng**: Hướng nhà, bàn làm việc, giường ngủ.
3. 🎨 **Trợ Vận Tương Sinh**: Màu sắc và chất liệu nội thất phù hợp.`;
        break;

      case 'huong-nha':
        prompt = `Bạn là chuyên gia Phong Thủy Bát Trạch Nhà Ở. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho gia chủ sinh năm ${body.namSinh} (${body.cungPhi}) kiểm tra Hướng Nhà: Hướng ${body.huongChon}.
Yêu cầu cấu trúc:
1. 🏡 **Thẩm Định Hướng Nhà ${body.huongChon}**: Đánh giá Mức độ Cát/Hung theo Bát Trạch.
2. 🛋️ **Bố Trí Không Gian Nội Thất**: Hướng Cửa chính, Hướng Bếp, Hướng Bàn thờ.
3. 🛠️ **Phương Pháp Hóa Giải/Kích Hoạt Vượng Khí**: Vật phẩm trấn trạch, chọn màu sơn nhà.`;
        break;

      case 'hop-tuoi':
        prompt = `Bạn là chuyên gia Phong Thủy Tương Hợp Hôn Nhân & Làm Ăn. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) độ tương hợp giữa:
- Người 1: Tuổi ${body.p1?.canChi} (Mệnh ${body.p1?.napAm}, Cung ${body.p1?.cungPhi})
- Người 2: Tuổi ${body.p2?.canChi} (Mệnh ${body.p2?.napAm}, Cung ${body.p2?.cungPhi})

Yêu cầu cấu trúc:
1. 💞 **Phân Tích Tương Hợp Ngũ Hành & Cung Bát Trạch**: Điểm hòa hợp và điểm xung khắc.
2. 💼 **Trong Làm Ăn / Hôn Nhân**: Tiềm năng kết hợp và phong cách đồng hành.
3. 💡 **Lời Khuyên Hóa Giải Xung Khác**: Phương pháp dung hòa đời sống & công việc.`;
        break;

      case 'dat-ten-con':
        prompt = `Bạn là chuyên gia Phong Thủy Đặt Tên & Ngũ Hành. Hãy viết bài gợi ý danh xưng chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho Bé họ ${body.hoCon}, sinh năm ${body.namCon} (${body.canChiCon}, Mệnh ${body.napAmCon}). Bố Mệnh ${body.napAmBo}, Mẹ Mệnh ${body.napAmMe}.
Yêu cầu cấu trúc:
1. 👶 **Định Hướng Đặt Tên Hợp Mệnh Bé & Bố Mẹ**: Nguyên tắc Tương Sinh Ngũ Hành.
2. ✨ **Gợi Ý Đủ 50 Tên Đẹp Phong Thủy Hợp Mệnh**: Chia rõ làm 5 nhóm (Mỗi nhóm 10 tên):
   - Nhóm 1: Trí Tuệ & Sáng Lạn (10 tên)
   - Nhóm 2: Bình An & May Mắn (10 tên)
   - Nhóm 3: Thành Công & Tài Lộc (10 tên)
   - Nhóm 4: Nhân Đức & Hiếu Thảo (10 tên)
   - Nhóm 5: Bản Lĩnh & Kiên Cường (10 tên)
3. 🌿 **Lưu Ý Khi Đặt Tên**: Tránh phạm húy và cách cân bằng vần bằng trắc.`;
        break;

      case 'ngay-tot':
        prompt = `Bạn là chuyên gia Phong Thủy Lịch Âm Dương. Hãy luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) kiểm tra Ngày ${body.ngay}/${body.thang}/${body.nam} (${body.canChiNgay}, Mệnh ${body.napAmNgay}) cho gia chủ tuổi ${body.canChiChu} (Mệnh ${body.napAmChu}) với mục đích: ${body.mucDich}.
Yêu cầu cấu trúc:
1. 📅 **Đánh Giá Cát Hung Ngày ${body.ngay}/${body.thang}/${body.nam}**: Khí tiết & Trật tự Can Chi.
2. 🤝 **Độ Tương Hợp Giữa Ngày & Gia Chủ**: Mức độ Cát lành cho công việc.
3. 💡 **Giờ Hoàng Đạo & Lời Khuyên Tiến Hành**: Các khung giờ đại cát nên khởi sự.`;
        break;

      case 'than-so-hoc':
        prompt = `Bạn là chuyên gia Thần Số Học Pitago. Hãy viết bài luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) cho Con Số Chủ Đạo ${body.lifePathNum} của người sinh ngày ${body.ngay}/${body.thang}/${body.namSinh}. Gồm: 1. Đặc điểm tính cách số ${body.lifePathNum}, 2. Điểm mạnh & Điểm yếu, 3. Định hướng nghề nghiệp & Lời khuyên phát triển.`;
        break;

      case 'mau-sac':
        prompt = `Bạn là chuyên gia Phong Thủy Ngũ Hành. Hãy viết bài luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>, <strong>) hướng dẫn ứng dụng màu sắc hợp Mệnh ${body.napAm} (${body.mauHop}) vào chọn màu Sơn nhà, màu Xe ô tô/xe máy, và Trang phục hàng ngày.`;
        break;

      case 'ten-doanh-nghiep':
        prompt = `Bạn là chuyên gia Phong Thủy Thương Hiệu. Hãy gợi ý 10 tên công ty/doanh nghiệp hợp tuổi chủ sinh năm ${body.namSinhChu} (Mệnh ${body.napAmChu}) kinh doanh lĩnh vực ${body.nganhNghe}. Trình bày chi tiết ý nghĩa từng tên.`;
        break;

      default:
        prompt = `Bạn là chuyên gia Phong Thủy Mệnh Lý. Hãy viết bài luận giải chi tiết (HTML: <h3>, <p>, <ul>, <li>) cho yêu cầu: ${JSON.stringify(body)}.`;
    }

    // =========================================================================
    // 2. GỌI GOOGLE GEMINI REST API (HỖ TRỢ CẢ KEY AIzaSy... LẪN KEY AQ...)
    // =========================================================================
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
        console.warn("Chuyển sang chế độ luận giải tự động dự phòng:", e);
      }
    }

    // =========================================================================
    // 3. NỘI DUNG LUẬN GIẢI DỰ PHÒNG CHẤT LƯỢNG CAO (FALLBACK HTML)
    // =========================================================================
    let fallbackText = '';

    if (toolType === 'dat-ten-con') {
      const ho = body.hoCon || 'Nguyễn';
      fallbackText = `
        <div class="space-y-6 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 👶 Định Hướng Đặt Tên Hợp Mệnh Bé & Bố Mẹ</h3>
            <p>Bé sinh năm <strong>${body.namCon || '2026'} (${body.canChiCon || ''})</strong> mang <strong>Mệnh ${body.napAmCon || ''}</strong>. Danh xưng được chọn theo quy tắc Tương Sinh giúp bổ khuyết ngũ hành cho Bé và hòa hợp với Bố Mẹ (Mệnh ${body.napAmBo || ''} & ${body.napAmMe || ''}).</p>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-3">2. ✨ Gợi Ý 50 Tên Đẹp Phong Thủy Hợp Mệnh (Phân Loại Ý Nghĩa)</h3>
            
            <div class="space-y-4 text-sm">
              <div class="p-3.5 bg-amber-50/60 dark:bg-gray-900/50 rounded-xl border border-amber-200/50 dark:border-gray-700">
                <strong class="text-amber-700 dark:text-amber-400 block mb-1">🧠 Nhóm 1: Trí Tuệ & Sáng Lạn (10 tên)</strong>
                <p class="text-gray-700 dark:text-gray-300">${ho} Minh Triết, ${ho} Anh Vũ, ${ho} Gia Hưng, ${ho} Đăng Khoa, ${ho} Tuệ Lâm, ${ho} Nhật Minh, ${ho} Minh Đức, ${ho} Quang Sáng, ${ho} Duy Tân, ${ho} Trí Dũng.</p>
              </div>

              <div class="p-3.5 bg-amber-50/60 dark:bg-gray-900/50 rounded-xl border border-amber-200/50 dark:border-gray-700">
                <strong class="text-amber-700 dark:text-amber-400 block mb-1">🕊️ Nhóm 2: Bình An & May Mắn (10 tên)</strong>
                <p class="text-gray-700 dark:text-gray-300">${ho} An Nhiên, ${ho} Bảo An, ${ho} Tùng Lâm, ${ho} Bình An, ${ho} Khánh An, ${ho} Trường An, ${ho} Tường An, ${ho} Phúc An, ${ho} An Hòa, ${ho} Thái An.</p>
              </div>

              <div class="p-3.5 bg-amber-50/60 dark:bg-gray-900/50 rounded-xl border border-amber-200/50 dark:border-gray-700">
                <strong class="text-amber-700 dark:text-amber-400 block mb-1">👑 Nhóm 3: Thành Công & Tài Lộc (10 tên)</strong>
                <p class="text-gray-700 dark:text-gray-300">${ho} Quốc Bảo, ${ho} Minh Đạt, ${ho} Thành Công, ${ho} Hữu Phước, ${ho} Tuấn Kiệt, ${ho} Minh Phát, ${ho} Tiến Đạt, ${ho} Hùng Cường, ${ho} Hoàng Phúc, ${ho} Vĩnh Phát.</p>
              </div>

              <div class="p-3.5 bg-amber-50/60 dark:bg-gray-900/50 rounded-xl border border-amber-200/50 dark:border-gray-700">
                <strong class="text-amber-700 dark:text-amber-400 block mb-1">❤️ Nhóm 4: Nhân Đức & Hiếu Thảo (10 tên)</strong>
                <p class="text-gray-700 dark:text-gray-300">${ho} Đức Phúc, ${ho} Nhân Nghĩa, ${ho} Thiện Nhân, ${ho} Trọng Nhân, ${ho} Đức Bình, ${ho} Bảo Khánh, ${ho} Hiếu Minh, ${ho} Phúc Thịnh, ${ho} Thiện Tâm, ${ho} Hữu Nghĩa.</p>
              </div>

              <div class="p-3.5 bg-amber-50/60 dark:bg-gray-900/50 rounded-xl border border-amber-200/50 dark:border-gray-700">
                <strong class="text-amber-700 dark:text-amber-400 block mb-1">🛡️ Nhóm 5: Bản Lĩnh & Kiên Cường (10 tên)</strong>
                <p class="text-gray-700 dark:text-gray-300">${ho} Uy Vũ, ${ho} Hùng Anh, ${ho} Chí Kiên, ${ho} Minh Uy, ${ho} Hoàng Bách, ${ho} Hải Đăng, ${ho} Thanh Tùng, ${ho} Quang Huy, ${ho} Việt Anh, ${ho} Trọng Tấn.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">3. ⚠️ Lưu Ý Phong Thủy Khi Đặt Tên</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li>Tránh đặt trùng tên với các bậc tiên tổ trong dòng họ (tránh phạm húy).</li>
              <li>Đảm bảo sự cân bằng giữa vần bằng và vần trắc để âm điệu đọc lên xuôi tai, rõ ràng.</li>
            </ul>
          </div>
        </div>`;
    } else if (toolType === 'so-dien-thoai') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 📱 Ý Nghĩa Phong Thủy Sim ${body.sdt || ''}</h3>
            <p>Số điện thoại sở hữu <strong>${body.soNut || 8} Nút</strong> và ứng với Quẻ Kinh Dịch <strong>${body.queType || 'Cát'}</strong> (${body.queDesc || ''}). Đây là dãy số chứa năng lượng ổn định, giúp gia tăng sự tin tưởng trong giao tiếp đối ngoại.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 💼 Tác Động Công Danh & Tài Lộc</h3>
            <p>Dãy số hỗ trợ tích cực cho việc đàm phán, mở rộng mối quan hệ đối tác và giữ gìn uy tín cá nhân trong công việc.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">3. 💡 Lời Khuyên Sử Dụng</h3>
            <p>Nên sử dụng số điện thoại này làm số liên lạc chính trong công việc, kết hợp với tinh thần làm việc chân thành để gặt hái thành công.</p>
          </div>
        </div>`;
    } else if (toolType === 'bien-so') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🚗 Cát Hung Biển Số Xe ${body.bienSo || ''}</h3>
            <p>Biển số xe có <strong>${body.soNut || 8} Nút</strong>, rơi vào Quẻ Kinh Dịch <strong>${body.queType || 'Cát'}</strong> (${body.queDesc || ''}). Ý nghĩa mang lại vạn sự bình an, vượng khí cho chủ xe trên mọi nẻo đường.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 💼 Hỗ Trợ Công Việc & Di Chuyển</h3>
            <p>Phương tiện mang biển số này tạo ấn tượng chỉn chu, vững vàng khi đi gặp gỡ khách hàng, đối tác và ký kết hợp đồng.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">3. 💡 Vật Phẩm Trợ Vận Cho Xe</h3>
            <p>Nên trang bị thêm tượng Phật Bổn Mạng nhỏ hoặc dây treo phong thủy may mắn để gia tăng năng lượng an lành.</p>
          </div>
        </div>`;
    } else if (toolType === 'con-so-may-man') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🎯 Ý Nghĩa Phong Thủy Các Con Số May Mắn</h3>
            <p>Gia chủ thuộc <strong>Mệnh ${body.napAm || 'Kim'}</strong>, Cung Bát Trạch <strong>${body.cungPhi || ''}</strong>. Các con số đại cát của bạn bao gồm: <strong class="text-amber-600">${body.mainNums || ''}</strong>.</p>
            <p>Các con số này mang năng lượng tương sinh giúp kích hoạt tài vận, mang lại sự thuận lợi và năng lượng tích cực trong cuộc sống hàng ngày.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 💡 Ứng Dụng Con Số May Mắn Vào Đời Sống</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Số điện thoại & Số tài khoản:</strong> Ưu tiên chọn các dãy số có chứa nhiều con số <strong>${body.mainNums || ''}</strong> ở phần đuôi.</li>
              <li><strong>Số nhà / Tầng ở / Biển số:</strong> Lựa chọn các số thuộc nhóm Tương Sinh <strong>(${body.tuongSinh || ''})</strong> để gia tăng sinh khí.</li>
              <li><strong>Chọn ngày giờ giao dịch:</strong> Ưu tiên thực hiện các công việc quan trọng vào các ngày hoặc giờ có đuôi trùng với số bản mệnh.</li>
            </ul>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">3. ⚠️ Con Số Nên Hạn Chế</h3>
            <p>Nên hạn chế chọn các dãy số có sự xuất hiện liên tục của nhóm con số kỵ <strong>(${body.ky || ''})</strong> để tránh làm suy giảm năng lượng bản mệnh.</p>
          </div>
        </div>`;
    } else if (toolType === 'cung-menh') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🏛️ Ý Nghĩa Cung Phi Bát Trạch</h3>
            <p>Gia chủ sinh năm <strong>${body.namSinh || ''}</strong> thuộc <strong>${body.cungPhi || ''}</strong>, Mệnh Nạp Âm <strong>Mệnh ${body.napAm || ''}</strong>. Cung Phi đóng vai trò cốt lõi trong việc xác định hướng nhà, hướng bếp và hướng làm việc mang lại sinh khí.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 🧭 Định Hướng Phong Thủy Trợ Vận</h3>
            <p>Hướng ứng hợp nhất mang đến may mắn và vượng khí là <strong>Hướng ${body.direction || 'Đông Bắc'}</strong>. Đặt vị trí cửa chính hoặc bàn làm việc quay về hướng này sẽ giúp công danh thông suốt, tài lộc hanh thông.</p>
          </div>
        </div>`;
    } else if (toolType === 'huong-nha') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🏡 Thẩm Định Hướng Nhà ${body.huongChon || ''}</h3>
            <p>Gia chủ thuộc <strong>${body.cungPhi || ''}</strong> khi chọn <strong>Hướng ${body.huongChon || ''}</strong> sẽ đón nhận sự cân bằng về trường khí trong không gian sống.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 💡 Lời Khuyên Bố Trí Không Gian</h3>
            <p>Nên ưu tiên đặt bàn thờ và hướng bếp theo nguyên tắc 'Tọa Họa Hướng Cát' để trấn trạch và gia tăng cát khí cho gia đình.</p>
          </div>
        </div>`;
    } else if (toolType === 'hop-tuoi') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 💞 Đánh Giá Sự Tương Hợp 2 Tuổi</h3>
            <p>Tuổi <strong>${body.p1?.canChi || ''} (${body.p1?.napAm || ''})</strong> và <strong>${body.p2?.canChi || ''} (${body.p2?.napAm || ''})</strong> có sự hòa hợp nhất định về mặt Ngũ Hành và Cung Phi Bát Trạch.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 💼 Lời Khuyên Trong Đồng Hành & Hôn Nhân</h3>
            <p>Sự thấu hiểu, tôn trọng nguyên tắc cá nhân và duy trì giao tiếp chân thành chính là chìa khóa duy trì mối quan hệ bền vững.</p>
          </div>
        </div>`;
    } else if (toolType === 'ngay-tot') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 📅 Đánh Giá Cát Hung Ngày ${body.ngay}/${body.thang}/${body.nam}</h3>
            <p>Ngày kiểm tra là ngày <strong>${body.canChiNgay || ''} (Mệnh ${body.napAmNgay || ''})</strong>. Đây là ngày sở hữu trường khí ổn định, có sự giao hòa tốt giữa Thiên Can và Địa Chi.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 🤝 Mức Độ Tương Hợp Với Gia Chủ (${body.canChiChu || ''})</h3>
            <p>Sự kết hợp giữa Nạp Âm ngày và Niên mệnh gia chủ mang lại năng lượng tương sinh thuận lợi, giúp tinh thần hanh thông, công việc trôi chảy.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">3. 💡 Lời Khuyên Tiến Hành: ${body.mucDich || ''}</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Giờ Hoàng Đạo khuyên dùng:</strong> Giờ Mão (5h - 7h), Giờ Tỵ (9h - 11h), Giờ Thân (15h - 17h).</li>
              <li><strong>Lưu ý tiến hành:</strong> Giữ tinh thần hoan hỷ, chuẩn bị chu đáo kế hoạch và chọn hướng xuất hành thuận lợi.</li>
            </ul>
          </div>
        </div>`;
    } else if (toolType === 'than-so-hoc') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🔢 Tổng Quan Con Số Chủ Đạo ${body.lifePathNum || 10}</h3>
            <p>Con số chủ đạo <strong>Số ${body.lifePathNum || 10}</strong> đại diện cho người có tính độc lập, khả năng thích ứng cao, linh hoạt và sở hữu tiềm năng lãnh đạo bẩm sinh.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 🌟 Điểm Mạnh & Lời Khuyên Phát Triển</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Điểm mạnh:</strong> Tự tin, thẳng thắn, quyết đoán, dễ thu hút người khác.</li>
              <li><strong>Lời khuyên:</strong> Tránh quá tự tin dẫn đến chủ quan, nên lắng nghe ý kiến đóng góp từ tập thể.</li>
            </ul>
          </div>
        </div>`;
    } else if (toolType === 'mau-sac') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🎨 Ứng Dụng Màu Trợ Vận Cho Mệnh ${body.napAm || ''}</h3>
            <p>Gia chủ sinh năm <strong>${body.namSinh || ''}</strong> thuộc <strong>Mệnh ${body.napAm || ''}</strong>. Nhóm màu tương sinh - tương hợp nhất là: <strong class="text-emerald-600">${body.mauHop || ''}</strong>.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 🚗 Hướng Dẫn Chọn Màu Xe & Sơn Nhà</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Màu xe nên chọn:</strong> Ưu tiên gam màu tương sinh để di chuyển an toàn, xe ít hỏng hóc.</li>
              <li><strong>Màu sơn nhà & Phòng làm việc:</strong> Kết hợp gam màu bản mệnh làm chủ đạo để tăng cảm giác an yên và tập trung.</li>
            </ul>
          </div>
        </div>`;
    } else if (toolType === 'ten-doanh-nghiep') {
      fallbackText = `
        <div class="space-y-4 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🏢 Định Hướng Đặt Tên Thương Hiệu (${body.nganhNghe || ''})</h3>
            <p>Chủ doanh nghiệp sinh năm <strong>${body.namSinhChu || ''}</strong> mang <strong>Mệnh ${body.napAmChu || ''}</strong>. Tên gọi thương hiệu nên kết hợp ngũ hành tương sinh với bản mệnh chủ và ngành nghề kinh doanh.</p>
          </div>
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. ✨ Gợi Ý Tên Doanh Nghiệp Hợp Mệnh</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Nhóm hưng vượng & phát tài:</strong> Thịnh Phát, Hưng Long, Vĩnh An, Gia Thái, Minh Hoàng.</li>
              <li><strong>Nhóm uy tín & bền vững:</strong> Bảo An, Trường Sơn, Đại Kim, Tùng Lâm, Việt Tín.</li>
            </ul>
          </div>
        </div>`;
    } else {
      // Mặc định: Bát Tự Tứ Trụ
      fallbackText = `
        <div class="space-y-5 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">1. 🌟 Tổng Quan Bản Mệnh & Tính Cách</h3>
            <p class="mb-2">Gia chủ sinh ngày <strong>${body.ngay}/${body.thang}/${body.namSinh}</strong>, sở hữu lá số Bát Tự với Trụ Ngày <strong>${body.truNgay}</strong> và Mệnh Nạp Âm <strong>Mệnh ${body.napAm}</strong>. Bạn là mẫu người có tư duy điềm tĩnh, làm việc trách nhiệm, sống thực tế và luôn là chỗ dựa vững chắc cho người thân.</p>
            <p>Trụ Năm <strong>${body.truNam}</strong> kết hợp Cung Phi Bát Trạch <strong>${body.cungPhi}</strong> cho thấy bạn sở hữu trực giác tốt, làm việc có nguyên tắc và luôn coi trọng sự hài hòa trong đời sống.</p>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">2. 💼 Định Hướng Sự Nghiệp & Tài Lộc</h3>
            <p class="mb-2">Bản mệnh phù hợp với các lĩnh vực đòi hỏi sự hoạch định, quản lý, tư vấn chuyên môn hoặc kinh doanh độc lập. Tài vận phát triển theo hướng tích lũy bền vững, càng về hậu vận càng ổn định.</p>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Ngành nghề thế mạnh:</strong> Quản lý dự án, Tài chính, Công nghệ, Bất động sản, Giáo dục & Sáng tạo.</li>
              <li><strong>Chiến lược tài chính:</strong> Ưu tiên tích lũy vào tài sản an toàn thay vì đầu tư mạo hiểm lướt sóng.</li>
            </ul>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">3. 💖 Tình Duyên & Gia Đạo</h3>
            <p>Trong tình cảm, bạn coi trọng sự chân thành và thấu hiểu. Bạn hết lòng chăm sóc cho gia đình, tuy nhiên nên tăng cường chia sẻ suy nghĩ nội tâm để tránh những hiểu lầm không đáng có.</p>
          </div>

          <div>
            <h3 class="text-base font-bold text-amber-700 dark:text-amber-400 mb-1">4. 💡 Bí Quyết Cải Vận Phong Thủy</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li><strong>Màu sắc trợ vận:</strong> Sử dụng trang phục và vật dụng có gam màu tương sinh với <strong>Mệnh ${body.napAm}</strong>.</li>
              <li><strong>Hướng làm việc:</strong> Đặt bàn làm việc quay về hướng hợp với Cung Phi <strong>${body.cungPhi}</strong> để gia tăng may mắn.</li>
              <li><strong>Thói quen tích cực:</strong> Duy trì thói quen thể thao nhẹ nhàng và giữ tinh thần an yên, lạc quan.</li>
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