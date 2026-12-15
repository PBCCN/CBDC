import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CBDC | 探索数字货币的无限可能",
  description: "CBDC 数字货币与区块链技术介绍平台。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
