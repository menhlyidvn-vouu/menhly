// src/lib/menhly.ts

export const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

export const CUNG_PHI = [
  { name: 'Khảm', element: 'Thủy', direction: 'Bắc', group: 'Đông Tứ Mệnh' },
  { name: 'Khôn', element: 'Thổ', direction: 'Tây Nam', group: 'Tây Tứ Mệnh' },
  { name: 'Chấn', element: 'Mộc', direction: 'Đông', group: 'Đông Tứ Mệnh' },
  { name: 'Tốn', element: 'Mộc', direction: 'Đông Nam', group: 'Đông Tứ Mệnh' },
  { name: 'Trung Cung', element: 'Thổ', direction: 'Trung Tâm', group: 'Trung' },
  { name: 'Càn', element: 'Kim', direction: 'Tây Bắc', group: 'Tây Tứ Mệnh' },
  { name: 'Đoài', element: 'Kim', direction: 'Tây', group: 'Tây Tứ Mệnh' },
  { name: 'Cấn', element: 'Thổ', direction: 'Đông Bắc', group: 'Tây Tứ Mệnh' },
  { name: 'Ly', element: 'Hỏa', direction: 'Nam', group: 'Đông Tứ Mệnh' }
];

export function getJDN(day: number, month: number, year: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function getTruNam(year: number) {
  let canIdx = (year - 4) % 10;
  let chiIdx = (year - 4) % 12;
  if (canIdx < 0) canIdx += 10;
  if (chiIdx < 0) chiIdx += 12;
  return { can: THIEN_CAN[canIdx], chi: DIA_CHI[chiIdx], canIdx, chiIdx, name: `${THIEN_CAN[canIdx]} ${DIA_CHI[chiIdx]}` };
}

export function getTruThang(month: number, yearCanIdx: number) {
  const chiIdx = (month + 1) % 12;
  const canIdx = ((yearCanIdx % 5) * 2 + 2 + (month - 1)) % 10;
  return { can: THIEN_CAN[canIdx], chi: DIA_CHI[chiIdx], canIdx, chiIdx, name: `${THIEN_CAN[canIdx]} ${DIA_CHI[chiIdx]}` };
}

export function getTruNgay(day: number, month: number, year: number) {
  const jdn = getJDN(day, month, year);
  const canIdx = (jdn + 9) % 10;
  const chiIdx = (jdn + 1) % 12;
  return { can: THIEN_CAN[canIdx], chi: DIA_CHI[chiIdx], canIdx, chiIdx, name: `${THIEN_CAN[canIdx]} ${DIA_CHI[chiIdx]}` };
}

export function getTruGio(gioChiName: string, dayCanIdx: number) {
  let chiIdx = DIA_CHI.findIndex(c => c.toLowerCase() === gioChiName.toLowerCase());
  if (chiIdx === -1) chiIdx = 6;
  const canIdx = ((dayCanIdx % 5) * 2 + chiIdx) % 10;
  return { can: THIEN_CAN[canIdx], chi: DIA_CHI[chiIdx], canIdx, chiIdx, name: `${THIEN_CAN[canIdx]} ${DIA_CHI[chiIdx]}` };
}

export function getNapAm(canName: string, chiName: string) {
  const canVal: Record<string, number> = { 'Giáp': 1, 'Ất': 1, 'Bính': 2, 'Đinh': 2, 'Mậu': 3, 'Kỷ': 3, 'Canh': 4, 'Tân': 4, 'Nhâm': 5, 'Quý': 5 };
  const chiVal: Record<string, number> = { 'Tý': 0, 'Sửu': 0, 'Ngọ': 0, 'Mùi': 0, 'Dần': 1, 'Mão': 1, 'Thân': 1, 'Dậu': 1, 'Thìn': 2, 'Tỵ': 2, 'Tuất': 2, 'Hợi': 2 };

  let sum = (canVal[canName] || 1) + (chiVal[chiName] || 0);
  if (sum > 5) sum -= 5;

  const elements: Record<number, string> = { 1: 'Kim', 2: 'Thủy', 3: 'Hỏa', 4: 'Mộc', 5: 'Thổ' };
  return elements[sum] || 'Mộc';
}

export function getCungPhi(year: number, isMale: boolean) {
  let sum = year.toString().split('').reduce((a, b) => a + parseInt(b), 0);
  while (sum > 9) sum = sum.toString().split('').reduce((a, b) => a + parseInt(b), 0);

  if (isMale) {
    let maleIndex = (11 - sum) % 9;
    if (maleIndex === 0) maleIndex = 9;
    return maleIndex === 5 ? CUNG_PHI[1] : CUNG_PHI[maleIndex - 1];
  } else {
    let femaleIndex = (sum + 4) % 9;
    if (femaleIndex === 0) femaleIndex = 9;
    return femaleIndex === 5 ? CUNG_PHI[7] : CUNG_PHI[femaleIndex - 1];
  }
}

// BỔ SUNG: Dữ liệu lời khuyên cải vận theo Ngũ Hành
export function getLoiKhuyen(napAm: string) {
  const adviceMap: Record<string, { mauHop: string; mauKy: string; vatPham: string; nganhNghe: string }> = {
    'Kim': {
      mauHop: 'Trắng, Xám, Ghi (Bản mệnh) & Vàng, Nâu đất (Thổ sinh Kim)',
      mauKy: 'Đỏ, Hồng, Tím (Hỏa khắc Kim)',
      vatPham: 'Trang sức Vàng/Bạch kim, Đồng hồ kim loại, Thạch anh trắng, Thạch anh vàng',
      nganhNghe: 'Tài chính, Ngân hàng, Kim khí, Công nghệ, Bất động sản'
    },
    'Mộc': {
      mauHop: 'Xanh lá cây (Bản mệnh) & Đen, Xanh nước biển (Thủy sinh Mộc)',
      mauKy: 'Trắng, Xám, Ghi (Kim khắc Mộc)',
      vatPham: 'Vòng tay gỗ Trầm hương, Cây cảnh phong thủy, Đá Aquamarine, Thạch anh tóc xanh',
      nganhNghe: 'Nông nghiệp, Bất động sản cây trồng, Giáo dục, Thời trang, Thiết kế'
    },
    'Thủy': {
      mauHop: 'Đen, Xanh dương (Bản mệnh) & Trắng, Xám, Ghi (Kim sinh Thủy)',
      mauKy: 'Vàng, Nâu đất (Thổ khắc Thủy)',
      vatPham: 'Bể cá phong thủy, Thạch anh đen, Đá núi lửa Obsidian, Vật phẩm phong thủy mạ vàng',
      nganhNghe: 'Vận tải, Du lịch, Thủy hải sản, Truyền thông, Marketing'
    },
    'Hỏa': {
      mauHop: 'Đỏ, Hồng, Tím (Bản mệnh) & Xanh lá cây (Mộc sinh Hỏa)',
      mauKy: 'Đen, Xanh nước biển (Thủy khắc Hỏa)',
      vatPham: 'Thạch anh hồng, Thạch anh tóc đỏ, Đá Ruby, Đèn đá muối thạch anh',
      nganhNghe: 'Ẩm thực, Năng lượng, Sáng tạo nội dung, Điện tử, Thương mại điện tử'
    },
    'Thổ': {
      mauHop: 'Vàng, Nâu đất (Bản mệnh) & Đỏ, Hồng, Tím (Hỏa sinh Thổ)',
      mauKy: 'Xanh lá cây (Mộc khắc Thổ)',
      vatPham: 'Đồ gốm sứ phong thủy, Đá Mắt Hổ vàng nâu, Thạch anh vàng, Bích ngọc',
      nganhNghe: 'Bất động sản, Kiến trúc, Xây dựng, Quản lý tài chính, Khoáng sản'
    }
  };

  return adviceMap[napAm] || adviceMap['Mộc'];
}
// BỔ SUNG VÀO CUỐI FILE src/lib/menhly.ts

// Bảng 80 Quẻ Cát Hung Phong Thủy
export const QUE_80: Record<number, { rating: string; type: 'Đại Cát' | 'Cát' | 'Bình' | 'Hung' | 'Đại Hung'; desc: string }> = {
  1: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Sự nghiệp thông suốt, vạn sự như ý, công danh rộng mở.' },
  2: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Thăng trầm vô định, chí lớn khó thành, cần kiên trì.' },
  3: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Âm dương hòa hợp, vạn sự hanh thông, danh lợi vẹn toàn.' },
  4: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Tiền đồ mờ mịt, gặp nhiều trở ái, cẩn trọng đầu tư.' },
  5: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Gia đạo êm ấm, sự nghiệp phát triển, tài lộc dồi dào.' },
  6: { rating: 'Cát', type: 'Cát', desc: 'Trời cho lộc quý, quý nhân phù trợ, thành công dễ dàng.' },
  7: { rating: 'Cát', type: 'Cát', desc: 'Dũng cảm tiến bước, vượt qua khó khăn, đạt được nguyện vọng.' },
  8: { rating: 'Cát', type: 'Cát', desc: 'Ý chí kiên cường, vượt qua sóng gió, vinh hoa phú quý.' },
  9: { rating: 'Hung', type: 'Hung', desc: 'Thương hại thân tâm, vất vả gian lao, đề phòng tiểu nhân.' },
  10: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Mọi nỗ lực vô ích, uổng phí công sức, nên cẩn trọng.' },
  11: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Gia môn vững chắc, thảo mộc gặp xuân, hồi sinh mạnh mẽ.' },
  12: { rating: 'Hung', type: 'Hung', desc: 'Sức yếu vất vả, thiếu mưu trí, cần có sự giúp đỡ.' },
  13: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Tài năng xuất chúng, đạt được đại nghiệp, danh tiếng xa gần.' },
  14: { rating: 'Hung', type: 'Hung', desc: 'Rút lui giữ mình, cô độc không tựa, cẩn thận tài chính.' },
  15: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Hài hòa vinh hoa, phước lộc thọ toàn, vạn sự như ý.' },
  16: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Quý nhân phù trợ, vị thế cao sang, danh thành lợi toại.' },
  17: { rating: 'Cát', type: 'Cát', desc: 'Quý nhân trợ giúp, phát triển thuận lợi, vượt qua thử thách.' },
  18: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Có chí thì nên, vượt mọi trở ngại, xây dựng cơ đồ.' },
  19: { rating: 'Hung', type: 'Hung', desc: 'Đoàn tụ vất vả, ghen ghét đố đố, vất vả lo toan.' },
  20: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Trắc trở liên miên, vạn sự dở dang, hao tốn tiền của.' },
  21: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Chuyên tâm làm ăn, độc lập tự cường, gây dựng sự nghiệp.' },
  22: { rating: 'Hung', type: 'Hung', desc: 'Thài năng khó phát, gặp nhiều trở ngại, cần kiên nhẫn.' },
  23: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Tài lộc dồi dào, thăng tiến vinh quang, vị thế vững chắc.' },
  24: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Tự lực gặt hái, tiền tài tích tụ, gia đạo hạnh phúc.' },
  25: { rating: 'Cát', type: 'Cát', desc: 'Thành công nhờ tài trí, thiên thời địa lợi, hanh thông.' },
  26: { rating: 'Hung', type: 'Hung', desc: 'Sóng gió bất ngờ, biến động khôn lường, cẩn trọng lời nói.' },
  27: { rating: 'Bình', type: 'Bình', desc: 'Lúc thắng lúc thua, giữ vững tâm trí thì mọi sự an lành.' },
  28: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Gặp nhiều tai họa, lao đao vất vả, giữ gìn sức khỏe.' },
  29: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Cát hung tự hóa, lộc tài tích tụ, công danh hiển đạt.' },
  30: { rating: 'Bình', type: 'Bình', desc: 'Thắng bại song hành, có chí thì thành, không nên vội vàng.' },
  31: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Tài trí vẹn toàn, quý nhân giúp đỡ, sự nghiệp lừng lẫy.' },
  32: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Gặp thời phát tài, làm đâu thắng đó, vinh hoa phú quý.' },
  33: { rating: 'Cát', type: 'Cát', desc: 'Rực rỡ như mặt trời, phát triển mạnh mẽ, cẩn thận kiêu ngạo.' },
  34: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Bị phá hoại, tai họa rình rập, cần cẩn trọng cao độ.' },
  35: { rating: 'Cát', type: 'Cát', desc: 'Ôn hòa bình an, tiến bước chắc chắn, gia đạo êm ấm.' },
  36: { rating: 'Hung', type: 'Hung', desc: 'Trôi dạt bấp bấp, sóng gió cuộc đời, cần giữ tâm an.' },
  37: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Hiền thục uy nghiêm, hiển đạt danh vọng, vạn sự thuận lợi.' },
  38: { rating: 'Bình', type: 'Bình', desc: 'Đường đời êm đềm, đủ ăn đủ mặc, không nên tham vọng lớn.' },
  39: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Vinh hoa phú quý, rực rỡ tiền đồ, làm nên nghiệp lớn.' },
  40: { rating: 'Hung', type: 'Hung', desc: 'Cẩn trọng tai tiếng, làm nhiều hưởng ít, giữ mình là chính.' },
  41: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Đức tài vẹn toàn, làm chủ cơ đồ, tiền tài sung túc.' },
  42: { rating: 'Bình', type: 'Bình', desc: 'Đa tài đa nghệ, nhưng cần tập trung mục tiêu chính.' },
  43: { rating: 'Hung', type: 'Hung', desc: 'Bề ngoài tươi tốt, bên trong vất vả, đề phòng chi tiêu.' },
  44: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Tiền bạc phân tán, gặp nhiều tai hại, nên cẩn trọng.' },
  45: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Tài trí hơn người, vượt sóng gió lớn, hướng tới thành công.' },
  46: { rating: 'Hung', type: 'Hung', desc: 'Gặp nhiều ghập ghềnh, cần lòng kiên trì vượt gian khó.' },
  47: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Gặp nhiều may mắn, quý nhân nâng đỡ, gia đình hạnh phúc.' },
  48: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Danh lợi vẹn toàn, mưu trí tài ba, sự nghiệp vững bền.' },
  49: { rating: 'Bình', type: 'Bình', desc: 'Cát hung đan xen, làm việc thiện tích đức sẽ bình an.' },
  50: { rating: 'Hung', type: 'Hung', desc: 'Thành bại bất thường, lúc lên lúc xuống, cần cẩn thận.' },
  51: { rating: 'Bình', type: 'Bình', desc: 'Cát trước hung sau, nên tích lũy lúc thịnh vượng.' },
  52: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Nhìn xa trông rộng, nắm bắt cơ hội, dựng nên cơ đồ.' },
  53: { rating: 'Hung', type: 'Hung', desc: 'Ngoại tỏ nội yếu, cần rèn luyện nội lực và tay nghề.' },
  54: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Gặp nhiều trở ngại, vất vả lo tốn, cố gắng nhẫn nại.' },
  55: { rating: 'Bình', type: 'Bình', desc: 'Bề ngoài vui vẻ, bên trong lo âu, giữ tâm bình an.' },
  56: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Thiếu nghị lực, dễ bỏ dở giữa chừng, cần thêm quyết tâm.' },
  57: { rating: 'Cát', type: 'Cát', desc: 'Cát hưng tự nhiên, vượt qua thử thách, vinh quang trở về.' },
  58: { rating: 'Bình', type: 'Bình', desc: 'Khổ trước sướng sau, kiên trì nhẫn nại sẽ gặt hái quả ngọt.' },
  59: { rating: 'Hung', type: 'Hung', desc: 'Mất phương hướng, làm việc dở dang, cần định hướng rõ.' },
  60: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Đồng tốn sức lực, khó đạt kết quả, hạn chế mạo hiểm.' },
  61: { rating: 'Cát', type: 'Cát', desc: 'Danh lợi thăng hoa, quý nhân chỉ lối, gia đạo yên vui.' },
  62: { rating: 'Hung', type: 'Hung', desc: 'Cẩn trọng tranh chấp, vất vả bận rộn, nên nhường nhịn.' },
  63: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Vạn sự như ý, vinh hoa sung túc, sự nghiệp đỉnh cao.' },
  64: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Gặp nhiều bất lợi, tai hại bất ngờ, giữ gìn cẩn thận.' },
  65: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Tài lộc đơm hoa, gia đạo an vui, sự nghiệp hanh thông.' },
  66: { rating: 'Hung', type: 'Hung', desc: 'Nhiều biến động, gia đạo xáo trộn, giữ bình tĩnh giải quyết.' },
  67: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Thông minh trí tuệ, nắm bắt thành công, tiền tài rộng mở.' },
  68: { rating: 'Cát', type: 'Cát', desc: 'Lập nghiệp thuận lợi, sáng tạo bứt phá, tài lộc dồi dào.' },
  69: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Bất an lo lắng, công việc trập trùng, nên cẩn trọng.' },
  70: { rating: 'Đại Hung', type: 'Đại Hung', desc: 'Diễn biến phức tạp, di chuyển cẩn thận, phòng mất mát.' },
  71: { rating: 'Bình', type: 'Bình', desc: 'Sự nghiệp trung bình, cần cù bù thông minh.' },
  72: { rating: 'Hung', type: 'Hung', desc: 'Tiền vào rồi ra, khó giữ của cải, cần quản lý tài chính.' },
  73: { rating: 'Cát', type: 'Cát', desc: 'An nhàn tự tại, công danh vừa đủ, gia đạo ấm êm.' },
  74: { rating: 'Hung', type: 'Hung', desc: 'Sức khỏe cần chú ý, hạn chế ôm đồm quá nhiều việc.' },
  75: { rating: 'Bình', type: 'Bình', desc: 'An thủ thường nhật, không nên tham vọng quá sức.' },
  76: { rating: 'Hung', type: 'Hung', desc: 'Vất vả cực nhọc, thành quả đến chậm, cố gắng kiên trì.' },
  77: { rating: 'Cát', type: 'Cát', desc: 'Vui vẻ hanh thông, nửa đời sau sung túc, con cháu giỏi giang.' },
  78: { rating: 'Bình', type: 'Bình', desc: 'Sự nghiệp bình hòa, cẩn thận lúc quyết định lớn.' },
  79: { rating: 'Hung', type: 'Hung', desc: 'Thiếu may mắn, làm ăn cẩn thận, tránh vay mượn lớn.' },
  80: { rating: 'Đại Cát', type: 'Đại Cát', desc: 'Hoàn hảo vẹn toàn, vạn sự đại cát, may mắn ngập tràn.' },
};

// Hàm tính Bói Số Điện Thoại & Biển Số Xe (Thuật toán 80 Quẻ)
export function calculatePhongThuySo(inputStr: string) {
  // Lọc chỉ giữ lại các chữ số
  const cleanDigits = inputStr.replace(/\D/g, '');
  if (!cleanDigits) return null;

  // 1. Tính tổng số nút (Tổng các chữ số % 10)
  const sumDigits = cleanDigits.split('').reduce((acc, curr) => acc + parseInt(curr), 0);
  let soNut = sumDigits % 10;
  if (soNut === 0) soNut = 10; // 0 nút tính là 10 nút (Đại cát)

  // 2. Tính Quẻ 80 Cát Hung (Lấy 4 số cuối)
  const last4Str = cleanDigits.length >= 4 ? cleanDigits.slice(-4) : cleanDigits;
  const last4Num = parseInt(last4Str, 10);
  
  let queIndex = Math.round(((last4Num / 80) - Math.floor(last4Num / 80)) * 80);
  if (queIndex === 0) queIndex = 80;

  const queData = QUE_80[queIndex] || QUE_80[80];

  return {
    rawInput: inputStr,
    cleanDigits,
    last4Digits: last4Str,
    soNut,
    queIndex,
    rating: queData.rating,
    type: queData.type,
    desc: queData.desc
  };
}