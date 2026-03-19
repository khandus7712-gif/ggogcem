import './globals.css';

export const metadata = {
  title: '꼭셈 | 사장님, 꼭 셈하세요',
  description: '외식업 사장님을 위한 초간단 매출·순수익 계산기. 하루 30초, 꼭셈. 남는 장사의 시작!',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#020617',
  openGraph: {
    title: '꼭셈 | 사장님, 꼭 셈하세요',
    description: '하루 30초, 꼭 셈해야 남는 장사. 외식업 사장님을 위한 초간단 순수익 계산기',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
