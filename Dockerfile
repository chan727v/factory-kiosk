FROM node:20-alpine
WORKDIR /app

# 기본 패키지만 설치 (서버 운영에 필요한 것만)
RUN apk add --no-cache \
    vim \
    curl \
    iputils

# .bashrc를 생성하고 .profile에서 source하도록 설정
RUN echo "alias ll='ls -al'" >> /etc/profile
RUN echo 'alias logs="cd /app/logs && ll"' >> /etc/profile
RUN echo 'alias log="cd /app/logs"' >> /etc/profile
ENV ENV="/etc/profile"

# package.json 파일들 복사 및 의존성 설치
COPY package*.json ./
RUN npm install

# 필요한 파일들 복사
COPY next.config.js ./
COPY tsconfig.json ./
COPY public ./public
COPY src ./src
COPY .next ./.next

# 로그 디렉토리 생성
RUN mkdir -p logs

EXPOSE 3000

# 개발 환경용 - 컨테이너 대기 상태
# CMD ["tail", "-f", "/dev/null"]

# 프로덕션 환경용 - Next.js 앱 실행
CMD ["npm", "start"]
