"use client";

import { useState } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState("");

  // 鮮度スコアを計算する関数
  const calculateFreshnessScore = (publishedAt: Date) => {
    const now = new Date();
    const diffDays = Math.floor(
      (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays <= 1) return 100;
    if (diffDays <= 3) return 90;
    if (diffDays <= 7) return 70;
    if (diffDays <= 30) return 40;
    return 10;
  };

  // 公開日を取得する関数
  const fetchArticleDate = async (url: string) => {
    try {
      const response = await fetch(
        "/api/fetch-date?url=" + encodeURIComponent(url)
      );
      const data = await response.json();
      return data.date as string | null;
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  // チェックボタン押下時
  const handleCheck = async () => {
    setResult("調査中...");
    const dateString = await fetchArticleDate(url);

    if (!dateString) {
      setResult("公開日が見つかりませんでした。");
      return;
    }

    const publishedAt = new Date(dateString);
    const score = calculateFreshnessScore(publishedAt);
    setResult(
      `公開日: ${publishedAt.toLocaleString()}\n鮮度スコア: ${score}点`
    );
  };

  return (
    <main
      style={{
        padding: 20,
        backgroundColor: "white",
        minHeight: "100vh",
        color: "black",
        fontFamily: "sans-serif",
      }}
    >
      <h1>記事鮮度チェッカー</h1>
      <input
        type="text"
        placeholder="記事のURLを入力"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{
          width: "100%",
          padding: 10,
          marginTop: 10,
          marginBottom: 12,
          borderRadius: 8,
          border: "1px solid #ccc",
        }}
      />
      <button
        onClick={handleCheck}
        style={{
          padding: "10px 20px",
          borderRadius: 8,
          border: "none",
          backgroundColor: "#007bff",
          color: "white",
          cursor: "pointer",
        }}
      >
        鮮度を調べる
      </button>
      <pre
        style={{
          marginTop: 20,
          whiteSpace: "pre-wrap",
          backgroundColor: "#f9f9f9",
          padding: 12,
          borderRadius: 8,
        }}
      >
        {result}
      </pre>
    </main>
  );
}
