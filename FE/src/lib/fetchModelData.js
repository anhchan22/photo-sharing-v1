import { useEffect, useState } from "react";

export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8081";
export const getToken = () => localStorage.getItem("photo-sharing-token");
export const getImageUrl = (fileName) => `${API_URL}/images/${encodeURIComponent(fileName)}?token=${getToken() || ""}`;

export async function sendRequest(url, options = {}) {
  const headers = { ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const response = await fetch(API_URL + url, { ...options, headers });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Yeu cau that bai");
  }
  return response;
}

async function fetchModel(url) {
  const response = await sendRequest(url);
  return response.json();
}

export function useModel(url) {
  const [result, setResult] = useState({});

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    fetchModel(url)
      .then((data) => {
        if (active) setResult({ url, data });
      })
      .catch((error) => {
        if (active) setResult({ url, error: error.message });
      });

    return () => {
      active = false;
    };
  }, [url]);

  return result.url === url ? result : {};
}

export default fetchModel;
