// ต้องตรงกับ appforluv/src/lib/types.ts (ThemeName, BgName) และ appforluv/src/styles/bg.css
export const THEME_OPTIONS = [
  { id: 'xmas', e: '🎄', label: 'คริสต์มาส', desc: 'หิมะตก ไฟประดับ ต้นคริสต์มาสในห้องไดโน สีแดง-เขียว-ทอง', accent: '#E8445A' },
  { id: 'default', e: '🌸', label: 'พาสเทลชมพู (แบบเดิม)', desc: 'ธีมหลักของแอป ไม่มีของตกแต่งเทศกาล', accent: '#FF7EA8' },
]
export const BG_OPTIONS = [
  { id: 'auto', label: 'ท้องฟ้าตามเวลา', desc: 'เช้า/กลางวัน/เย็น/กลางคืน เปลี่ยนเอง (แบบเดิม)', swatch: 'linear-gradient(135deg, #FFD9C7 0%, #CFEAFF 35%, #FFB199 65%, #34306C 100%)' },
  { id: 'pink', label: 'ชมพูซากุระ', swatch: 'linear-gradient(180deg, #FFC6DA 0%, #FFDCE8 35%, #FFEFF5 75%, #FFF6F9 100%)' },
  { id: 'sky', label: 'ฟ้าใส', swatch: 'linear-gradient(180deg, #A9D8FF 0%, #CBE7FF 35%, #E8F4FF 75%, #F4FAFF 100%)' },
  { id: 'mint', label: 'มิ้นท์', swatch: 'linear-gradient(180deg, #A8E8CD 0%, #C9F2DF 35%, #E6FAF0 75%, #F3FDF8 100%)' },
  { id: 'lav', label: 'ลาเวนเดอร์', swatch: 'linear-gradient(180deg, #CDBDFF 0%, #DED3FF 35%, #F0EBFF 75%, #F8F5FF 100%)' },
  { id: 'peach', label: 'พีช', swatch: 'linear-gradient(180deg, #FFC9A8 0%, #FFDCC6 35%, #FFEDE2 75%, #FFF7F1 100%)' },
  { id: 'cream', label: 'ครีม', swatch: 'linear-gradient(180deg, #F5E6C8 0%, #FAEFD9 35%, #FDF7EA 75%, #FFFCF4 100%)' },
  { id: 'night', label: 'กลางคืนตลอด', swatch: 'linear-gradient(180deg, #24224F 0%, #34306C 40%, #51468C 80%, #6A579F 100%)', dark: true },
]
