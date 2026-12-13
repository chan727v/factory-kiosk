
const path = require('path');
const fs = require('fs');

// 로그 디렉토리 설정
const logDir = path.resolve(process.cwd(), 'logs');

// 로그 디렉토리가 없으면 생성
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

// ANSI 이스케이프 코드 제거 함수 개선
const stripAnsi = (str) => {
  if (typeof str !== 'string') return str;
  return str
    .replace(/\u001b\[\d+m/g, '')                  // 기본 ANSI 색상 코드
    .replace(/\u001b\[(\d+;)*\d+m/g, '')          // 복합 ANSI 색상 코드
    .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '')        // 다른 형식의 ANSI 코드
    .replace(/\x1B\[([0-9]{1,3}(;[0-9]{1,3})*)?[m|K]/g, '') // 추가 ANSI 패턴
    .replace(/[\x00-\x09\x0B-\x0C\x0E-\x1F\x7F-\x9F]/g, ''); // 제어 문자
};

// 현재 날짜의 로그 파일 경로
const getLogFilePath = () => {
  const now = new Date();
  now.setHours(now.getHours() + 9); // KST
  const date = now.toISOString().split('T')[0];
  return path.join(logDir, `app-${date}.log`);
};

// 한국 시간 타임스탬프 생성
const getKoreanTimestamp = () => {
  const date = new Date();
  date.setHours(date.getHours() + 9);
  
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  
  return `[${year}-${month}-${day} ${hours}:${minutes}:${seconds}]`;
};

// 로그 작성 함수
const writeLog = (message, level = 'info') => {
  const timestamp = getKoreanTimestamp();
  const cleanMessage = stripAnsi(message);
  const logMessage = `${timestamp} ${level}: ${cleanMessage}\n`;
  
  fs.appendFileSync(getLogFilePath(), logMessage);
};

// 원본 함수들 저장
const originalStdoutWrite = process.stdout.write.bind(process.stdout);
const originalStderrWrite = process.stderr.write.bind(process.stderr);

// 이미 처리된 메시지를 추적하기 위한 Set
const processedMessages = new Set();

// stdout/stderr 가로채기
process.stdout.write = function(chunk, encoding, callback) {
  if (chunk) {
    const str = chunk.toString();
    if (str.trim() && !processedMessages.has(str)) {
      processedMessages.add(str);
      writeLog(str.trim(), 'info');
      setTimeout(() => processedMessages.delete(str), 1000);
    }
  }
  return originalStdoutWrite(chunk, encoding, callback);
};

process.stderr.write = function(chunk, encoding, callback) {
  if (chunk) {
    const str = chunk.toString();
    if (str.trim() && !processedMessages.has(str)) {
      processedMessages.add(str);
      writeLog(str.trim(), 'error');
      setTimeout(() => processedMessages.delete(str), 1000);
    }
  }
  return originalStderrWrite(chunk, encoding, callback);
};
