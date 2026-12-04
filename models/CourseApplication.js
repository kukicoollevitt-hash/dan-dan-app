// models/CourseApplication.js
const mongoose = require("mongoose");

const CourseApplicationSchema = new mongoose.Schema({
  // 지점 정보 (학교용)
  branchName: {
    type: String,
    default: ''
  }, // 지점명(학교명)

  // 학원 정보 (학원용)
  academyName: {
    type: String,
    default: ''
  }, // 학원명

  // 사용자 타입: school(학교용) / academy(학원용)
  userType: {
    type: String,
    enum: ["school", "academy"],
    default: "school"
  },

  // 진단시험지 종류: general(일반 독해진단) / elem(초등 모의=업) / mid(중등 모의=핏)
  testType: {
    type: String,
    default: "general"
  },

  // 학생 정보
  studentGrade: {
    type: String,
    required: true
  }, // 학년
  studentClassNum: {
    type: String,
    default: ''
  }, // 반
  studentName: {
    type: String,
    required: true
  }, // 학생 이름
  studentPhone: {
    type: String,
    required: true
  }, // 학생 연락처
  parentPhone: {
    type: String,
    required: true
  }, // 학부모 연락처

  // 진단 결과
  grade: {
    type: String,
    required: true
  }, // 등급
  series: {
    type: String,
    required: true
  }, // 시리즈 (예: "시즌1", "시즌2")

  // 학생 답안 (각 문제별 선택한 답 인덱스, 0-3)
  answers: {
    type: [Number],
    default: []
  },

  // 점수 (정답 개수 0~25, 기존 호환용)
  score: {
    type: Number,
    default: 0
  },

  // 가중치 점수 (0~100, 영역별 가중치 적용. 학원용 신규 응시자부터 사용)
  // 핵심3·구조4·어휘3·추론5·비판5 (영역당 5문항 × 가중치 = 100점 만점)
  weightedScore: {
    type: Number,
    default: null
  },

  // 소요 시간
  duration: {
    type: String,
    default: ''
  },

  // 🛡️ 보장 전송 멱등키 — 클라이언트가 응시 1건마다 발급. 재시도/재전송이 와도 중복 저장 방지
  submissionId: {
    type: String
  },

  // 등록 시간
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// submissionId가 있을 때만 유니크 강제(없는 기존/상담폼 문서는 제약 없음)
CourseApplicationSchema.index(
  { submissionId: 1 },
  { unique: true, partialFilterExpression: { submissionId: { $type: "string" } } }
);

module.exports = mongoose.model("CourseApplication", CourseApplicationSchema);
