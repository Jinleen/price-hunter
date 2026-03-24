import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Price Hunter - 电商价格监控工具",
  description: "自动监控淘宝、京东、拼多多、亚马逊商品价格变化，降价提醒",
  keywords: ["价格监控", "电商", "降价提醒", "比价", "淘宝", "京东"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
