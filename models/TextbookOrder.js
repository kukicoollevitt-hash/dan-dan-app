const mongoose = require('mongoose');

// 개별 교재 항목 스키마
const textbookItemSchema = new mongoose.Schema({
  bookType: {
    type: String,
    enum: ['브레인문해력', '고래도서관', '브레인비평', '특강교재', '문해어휘학습장', '(신)문해어휘학습장', '과목별교재', '현대문법교재', '서술형내신문학교재', '세계사교재', '창작독서입문'],
    required: true
  },
  series: {
    type: String,
    required: true
    // 브레인문해력: 브레인온, 업, 핏, 딥
    // 고래도서관: 시즌1, 시즌2, 시즌3
    // 브레인비평: BRAIN ON, BRAIN UP, BRAIN FIT, BRAIN DEEP
    // 특강교재: 한국사 (기본+심화 통합 2권 세트)
    // 문해어휘학습장: 어휘학습장 (issueNumber 1~4 = 권 번호)
    // 창작독서입문: 창작독서 입문편 (issueNumber 1~9 = 권 번호)
    // 과목별교재: 브레인온, 업, 핏, 딥 (issueNumber 1~14 = 과목 순번, subjectName에 과목명)
  },
  issueNumber: {
    type: Number,
    min: 1,
    max: 14,   // 과목별교재의 과목 순번(1~14)까지 허용
    required: true
  },
  subjectName: {
    type: String,
    default: ''   // 과목별교재 전용: 생물·지구과학·물리 등 과목명
  },
  quantity: {
    type: Number,
    min: 1,
    required: true
  },
  unitPrice: {
    type: Number,
    default: 14000
  },
  subtotal: {
    type: Number,
    default: 0
  }
});

// 교재 신청 메인 스키마
const textbookOrderSchema = new mongoose.Schema({
  // 신청자 정보
  applicantName: {
    type: String,
    required: true
  },
  branchName: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },

  // 배송지 정보
  postcode: { type: String, default: '' },
  address: { type: String, default: '' },          // 기본 주소 (도로명 또는 지번)
  addressDetail: { type: String, default: '' },    // 상세 주소

  // 금액 기준 연도: 0 = 기존(단가에 VAT 별도, 배송비 3,000원) / 2027 = 단가가 VAT 포함 최종 금액, 배송비 5,000원
  priceYear: { type: Number, default: 0 },

  // 신청 교재 목록
  items: [textbookItemSchema],

  // 총계
  totalQuantity: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    default: 0
  },

  // 상태 (기존 단일 status 유지 — 호환성)
  status: {
    type: String,
    enum: ['신청완료', '확인중', '배송준비', '배송완료', '취소'],
    default: '신청완료'
  },

  // 슈퍼관리자 일괄 관리용 3단 상태 (독립 토글)
  paymentConfirmed:   { type: Boolean, default: false },  // 결제 완료
  paymentConfirmedAt: { type: Date,    default: null },
  orderConfirmed:     { type: Boolean, default: false },  // 주문 확인
  orderConfirmedAt:   { type: Date,    default: null },
  deliveryCompleted:  { type: Boolean, default: false },  // 배송 완료
  deliveryCompletedAt:{ type: Date,    default: null },

  // 재고 차감 시점 — 멱등성 보장 (한 번 차감된 주문은 다시 차감하지 않음)
  inventoryDecrementedAt: { type: Date, default: null },

  // 메모
  memo: {
    type: String,
    default: ''
  },

  // 타임스탬프
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 저장 전 금액 자동 계산
textbookOrderSchema.pre('save', function(next) {
  // 각 아이템의 소계 계산
  this.items.forEach(item => {
    item.subtotal = item.quantity * item.unitPrice;
  });

  // 총 권수, 총 금액 계산
  this.totalQuantity = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalAmount = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('TextbookOrder', textbookOrderSchema);
